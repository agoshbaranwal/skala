#!/usr/bin/env python3
"""The link previews (1200x630): og.png, and in og/ one picture for each thing a link can be
(today's puzzle, Settle it, Know me, and "Can you beat N?" for 1 to 30). Headless Chrome, no tab."""
import io, os, sys, time, base64
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from cdp import Chrome
from PIL import Image
OUT = os.path.join(ROOT, "og"); os.makedirs(OUT, exist_ok=True)
SHOTS = [("today", "Today's trivia", "Same eight tiles for everyone"), ("settle", "Settle it", "Rank it together, find the odd one out"), ("knowme", "How well do you know me?", "Put these in my order")]
SHOTS += [("room", "Come and play with me", "Same tiles for everyone"), ("neutral", "Triviw", "")]
SHOTS += [("beat-%d" % n, "Can you beat %d?" % n, "Same tiles for you") for n in range(1, 31)]
with Chrome(1200, 630) as c:
    c.resize(1200, 630, dpr=1)
    c.goto("file://" + os.path.join(HERE, "og.html"), settle=1.5)
    c.eval("return document.fonts.ready.then(() => 1)"); time.sleep(0.4)
    c.shot(os.path.join(ROOT, "og.png"))
    for name, head, line in SHOTS:
        c.eval("document.getElementById('h').textContent = %r; document.getElementById('p').textContent = %r; return 1" % (head, line)); time.sleep(0.06)
        d = c.send("Page.captureScreenshot", format="jpeg", quality=88)
        open(os.path.join(OUT, name + ".jpg"), "wb").write(base64.b64decode(d["data"]))
print("written:", len(SHOTS) + 1)
