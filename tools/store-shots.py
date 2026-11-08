#!/usr/bin/env python3
"""Store and install screenshots of the real game (shots/): phone 1080x1920 (360x640 at 3x) and
desktop 1920x1080, in a lived-in state (a streak going, a game midway). Headless, no tab anywhere.
    python3 tools/store-shots.py            then: node scripts/build.mjs (copies them into site/)
"""
import datetime as dt, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "test"))
sys.argv = ["final.py"]
import final as F
from cdp import Chrome
OUT = os.path.join(ROOT, "shots"); os.makedirs(OUT, exist_ok=True)
today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
lived = {"streak": {"n": 12, "last": d(1), "best": 21, "freezes": 1, "played": [d(k) for k in range(1, 13)], "frozen": []},
         "recent": ["height", "price", "films"], "best:normal:height": 11, "best:normal:price": 6, "best:normal:speed": 15,
         "best:normal:films": 7, "stats": {"games": 64, "tiles": 812, "right": 590, "since": d(30)}}
F.start_server()
try:
    with Chrome(360, 640, mobile=True) as c:
        c.resize(360, 640, mobile=True, dpr=3)
        c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        F.fresh(c, extra=lived); time.sleep(1.2)
        c.shot(os.path.join(OUT, "phone-home.png"))
        F.play_way(c, "classic", "height"); F.wait_state(c, "ready")
        for _ in range(4): F.place(c, True, 1.1)
        time.sleep(1.4); c.shot(os.path.join(OUT, "phone-game.png"))
        F.fresh(c, extra=lived)
        c.eval("document.querySelector('.ru-streakpill').click(); return 1"); time.sleep(1.6)
        c.shot(os.path.join(OUT, "phone-streak.png"))
    with Chrome(1920, 1080) as c:
        c.resize(1920, 1080, dpr=1)
        F.fresh(c, extra=lived); time.sleep(1.4)
        c.shot(os.path.join(OUT, "desktop-home.png"))
finally:
    F.stop_server()
print("shots written to shots/")
