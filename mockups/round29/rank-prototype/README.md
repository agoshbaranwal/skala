# Rank, Card Table: playable prototype (Round 29)

Published privately at https://claude.ai/artifact/PH4hHreFTGgEbKnKwRbyVh (pass that URL as `url` to update it).

- `src.html` is the page; `build.py` inlines `tiles.json` (the Height deck's tiles with photos) and `credits.json`,
  writes `index.html` (published) and `test.html` (the same inside the artifact wrapper, for local tests).
- Photos: copy `pics/height/*.webp` into `img/` next to the built page before building.
- `serve.py PORT DIR` serves with UTF-8; `test1.py`, `test2.py`, `test4.py` drive it headless (tools/cdp.py from
  ~/Game/Climate Change/tools) with touch, mouse and keyboard, and film drops as GIFs.
- Not part of the game yet: Round 29 builds it into src/ once he approves the prototype.
