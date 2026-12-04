# Shortening cut Rush descriptions (4 Dec 2026)

The owner: "fix everything. we cant have bad translation." A Rush card shows the label and up to THREE lines of the
card's description on a half-width card on a 390 x 844 phone. In your language some existing translated descriptions
(`decks.<deck>.cards.<id>[1]` in i18n/<lang>.json) run past three lines and end in "…".

1. Measure: `python3 test/rushfit.py --langs <lang>` (headless; it writes the clamped ids per language into
   test/out/rushfit-langs.json). Work from that list.
2. For each clamped card, write a shorter description in your language that fits three lines, true to the English
   description (decks/<deck>.json `detail`): describe, never rank; keep the most useful hint (nationality, field, place),
   drop filler first; the names people in your language really use; no full stop at the end. Don't touch the label,
   fact or "as".
3. Put them in test/out/shorten/<lang>.json as {"<card id>": "<new description>"}. Apply them to a COPY to measure:
   `python3 test/rushfit.py --langs <lang> --apply test/out/shorten/<lang>.json` if that option exists; otherwise write
   the new lines into i18n/<lang>.json yourself (only those card descriptions, keeping the file's compact one-line JSON
   format: json.dumps(..., ensure_ascii=False, separators=(",", ":"))) and re-measure until 0 are clamped at 390.
4. `python3 tools/check-translation.py <lang>` style rules still apply; `node --test test/*.test.mjs` must stay green.
5. Don't commit; the lead commits after a second reader has read every changed line.

Note: test/rushfit.py measures the BUILT translations (dist/lang/<lang>.json), so after editing i18n/<lang>.json run
`node scripts/build.mjs` before measuring again. Other translators build at the same time: if a build or a measurement
fails because a file is mid-write, wait 20 seconds and retry. Edit only your own languages' i18n files.
