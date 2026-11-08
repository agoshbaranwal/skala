#!/usr/bin/env python3
"""The link preview (og.png, 1200x630) from tools/og.html, in headless Chrome (no tab anywhere)."""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from cdp import Chrome
with Chrome(1200, 630) as c:
    c.resize(1200, 630, dpr=1)
    c.goto("file://" + os.path.join(HERE, "og.html"), settle=2.0)
    c.eval("return document.fonts.ready.then(() => 1)"); time.sleep(0.5)
    c.shot(os.path.join(ROOT, "og.png"))
print("og.png written")
