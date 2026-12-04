# Round 30: launch-ready, Part 1 (the game) and Part 2 (legal) of LAUNCH.md

Started 28 Nov 2026, the day Round 29 went live. **This file is the truth for the round.**

## His brief (28 Nov, while away: "without asking me any questions, take judgement calls ... finish everything in one go")
1. Polish to a designer's standard on every screen, phone and computer, light and dark; finish Round 29's design sweep
   leftovers (one icon-button style, one section-label style, one selected style, one field style, everywhere); check every
   screen at 320, 390 and a computer, in English and German.
2. Round 29's owed items: Rank on short computer windows (1000x570, 1280x800 while dragging); card names cut at 320 px and
   the hand's label covering the "?"; Film mode on a computer; content: the same thing with two numbers in two categories
   (giraffe, Paris), cricket ratings for the UK, IPL auction prices in lakh.
3. Refresh stale numbers (followers, net worth, prices, streams, population, subscribers); the date in the scope line;
   translate changed text into 13 languages.
4. Judge by looking: his brief line by line against the real screens, animations filmed frame by frame.
5. Trademark research on "Skala" (India, EU, US, both stores). 6. Terms of use (terms.html), linked from Settings and the
   store listing; privacy.html re-checked against Round 29. 7. Photos of real people: a one-page memo, recommendation as
   an MCQ: **his decision**.
Release as usual: 13 languages + second read, full checks, deploy, live check, this file, memory, LAUNCH.md rows.

## Judgement calls (he asked for none of these to be put to him; each is reversible)
- J1 Design: the design sweep's 20 rules (research_notes/Round 29/design_sweep.md section 4) are the standard; where a
  rule and his earlier ruling differ, his ruling wins.
- J2 Photos of real people: nothing changes in the game until he picks (memo: research_notes/Round 30/photos_of_people.md).
- J3 Name: Skala stays; "Skala: Trivia Game" is already the store title. No rename, no filing (report:
  research_notes/Round 30/trademark_skala.md).
- J4 Stale numbers: only two categories were not checked since Round 26 (every other count was re-read 17-26 Nov):
  Football clubs on Instagram (August) and Population (no date). Both refreshed; Population uses the UN's mid-2025
  estimates for every country and territory, so the Vatican reads 501 (its own count says 882) for one consistent basis.
- J5 IPL auction prices are stored in rupees and printed the Indian way (lakh below a crore): "₹10 lakh", "₹27 crore".
- J6 Paris (and Tokyo, LA, São Paulo) keep two numbers: Population counts UN urban areas, the city lists count city
  limits, and each basis line says so; a city game never mixes the two. The animals were different: Weight now uses
  Animal weight's figure, source and description for the 8 shared animals (giraffe 800 kg, sperm whale 28.5 t...), and
  their translated descriptions were copied across, so nothing new to translate.
- J7 Cricket for UK players: in cricket categories the "Europe" familiarity column is only used where cricket shows
  (the UK and Ireland), so it now rates English greats and global stars as well known (Root, Cook, Anderson, Broad,
  Stokes, Lord's...).
- Design (JD, src/*.css and the UI parts of src/*.js; before/after contact sheets in test/out/r30-look/):
  - JD1 One round icon button = the 40 px grey circle (.ru-round) on pages, sheets and detail cards; games keep the
    40 px key, r12 everywhere (the climb's key was already 12, the others 14). Hearts on cards (30 px toggles) and the
    header's flag (32, beside the 32 px streak pill) are not icon buttons and stay.
  - JD2 Section label = overline + hairline, and the hairline is ink everywhere (his Round 28 pick, "labelled rules";
    Play's shelves had grey ones). Exception: on the Settings page Sound is a row of the GAME group (sentence case like
    the rows under it), because an overline under GAME read as a second section; in the sheets it is an overline.
  - JD3 Segmented controls: purple thumb with white words in light; in dark the thumb is the light purple, so its words
    stay dark (#17122B) for contrast, as before. Filter chips: one outlined chip, ink when chosen (History's and Know
    me's were two looks; Know me's chosen chip was white on white).
  - JD4 One field (52, r12, grey well) includes the All topics search (was a 48 pill) and Call it's date and time.
  - JD5 Page primary = 52 everywhere (base was 54; the friends sheet 58; the room's Start 62; the yellow box's Send 48).
  - JD6 Links: ink 15/700, no underline, no purple (Change, Lock my call ›, Nudge, Add an option, Report). The language
    list keeps purple for the chosen language (a selected state, not a link).
  - JD7 A sub-page title too long for one line is set smaller (down to 18 px); only a title that still cannot fit wraps
    ("How well do you know me?" at 320, Indonesian at 390); no copy was shortened (no new words).
  - JD8 Rank on a short computer window: the app's 560 px floor yields to the window (min(560px, 100dvh)), the old
    road's padding no longer applies to the Card Table, and the card in hand shrinks before the column. The hand's
    label always starts right of the "?" (it covered it on low cards and on long names).
  - JD9 At 320 px a Card Table card drops its thumbnail (the photo is right under it) and its number is fitted to half
    the band, so names keep two lines; numbers may go down to 24 px (was 29).
  - JD10 Quiz on a short phone (320 x 640), once answered: the question and time bar (already read) and the yellow
    "Taller than X" reference step aside, the photo takes what the answers leave and the rows close up, so the sheet
    covers nothing (it covered two of four answers); the "who" under each number hides there (the sheet names the one
    picked). Phones taller than 700 px are unchanged.
  - JD11 Film mode on a computer: header, cards and address in one 480 px column; the cards share the height; the "or"
    sits at the right of the seam, off the first card's name plate.
  - JD12 Rush cards show two lines of description (the look file cut them to one, against table.css's intent); a long
    verdict ("It's Great Pyramid of Giza") wraps to two lines instead of an ellipsis (20 px at 320).
  - JD13 The Terms of Use row reads "Terms of Use" (the brief's words and terms.html's title) next to "Privacy policy";
    it is English until the translators add it (the unit test lists it for 13 languages).
  - JD14 On 320-360 px phones today's card puts its key under the name (a long "Continue" in Russian left the name 87 px
    and split a word); 390 and up keep the key beside the name.

## Status
- [x] Part 2.7 trademark research (research_notes/Round 30/trademark_skala.md)
- [x] Part 2.10 terms.html written; privacy.html re-checked (three ways, favourites, challenge inbox); sitemap, store
  listing
- [x] Part 2.4 photos memo (research_notes/Round 30/photos_of_people.md); his pick pending
- [x] Settings links Terms of Use (3094a8f5; translations owed)
- [x] Content: refresh (clubs 39/39 to Nov 2026, population 46/72 to UN mid-2025), duplicates, UK cricket ratings, IPL in lakh (4fa9f68d)
- [x] Design: one icon button, one section label, one selected style, one field; owed UI items; every screen at 320/390/
  computer, light/dark, en/de (3094a8f5, d6d7c977, 56d5fe1b, 65c22b02, 4c391166, 75d78cab; JD1-JD14); checks after the last of them: main suite 2,687 pass / 0 fail, phone suite 2,512 / 0 (play.py fits: 0 names past two lines at 320; never_stuck green at 1000x570 and 1280x800; final.py names_fit and round9 Film mode green); script 169.4/170 KB gzipped, styles 218.1/225 KB (41.9/44 gzipped). The unit test still lists "Terms of Use" as untranslated in 13 languages
- [ ] Translations + second read
- [ ] Checks, look-through, release, LAUNCH.md rows, memory
