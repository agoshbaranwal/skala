#!/usr/bin/env python3
"""Draws og.png, the picture shown when a link to the game is pasted somewhere.
Uses the game's own share drawing (Triviw.drawShare), so the two always match. Needs dist/ built:
    python3 scripts/make-og.py
"""
import base64, os, subprocess, sys, time
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome  # noqa: E402

server = subprocess.Popen([sys.executable, "-m", "http.server", "5199", "--bind", "127.0.0.1", "--directory", REPO], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.5)
try:
    with Chrome(1280, 800) as c:
        c.goto("http://127.0.0.1:5199/index.html", settle=1.5)
        data = c.eval("""return document.fonts.load('800 62px Rubik').then(() => {
          const k = document.createElement('canvas');
          Triviw.drawShare(k, { heading: 'Triviw', name: 'Put things in order', score: '8 of 8?', marks: [true, true, false, true, true, true, false, true] });
          return k.toDataURL('image/png'); })""")
        open(os.path.join(REPO, "og.png"), "wb").write(base64.b64decode(data.split(",")[1]))
        print("og.png written")
finally:
    server.kill()
