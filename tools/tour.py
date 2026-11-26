# A tour of Skala's main screens as a returning player sees them (Round 27 design audit). Run: TEST_DB=triviw_tour python3 tools/tour.py
import sys, os, time, datetime as dt
sys.argv = ["final.py"]
sys.path.insert(0, "/Users/agosh/Game/rankup-viral/test"); sys.path.insert(0, "/Users/agosh/Game/rankup-viral/tools")
os.chdir("/Users/agosh/Game/rankup-viral")
import final as F
OUT = os.path.join("/Users/agosh/Game/rankup-viral", "test", "out", "tour") + "/"; os.makedirs(OUT, exist_ok=True)
today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
lived = {"streak": {"n": 12, "last": d(1), "best": 20, "freezes": 2, "played": [d(k) for k in range(1, 13)], "frozen": []},
         "recent": ["height", "boxoffice", "speed"], "best:normal:height": 16, "best:normal:speed": 11, "best:normal": 16, "rush2:best:normal:height": 19,
         "stats": {"games": 64, "tiles": 700, "right": 520, "since": d(30)}, "installNudge": "done", "cookies": False, "hintsSeen": True,
         "album": {"height": {str(i): 1 for i in range(1, 30)}}}
def shot(c, n): time.sleep(0.5); c.shot(OUT + n + ".png")
F.start_server()
try:
    with F.phone() as c:
        F.fresh(c, extra=lived); time.sleep(1.2); shot(c, "01-home")
        c.eval("window.scrollTo(0, 900); return 1"); shot(c, "02-home-lower")
        c.eval("window.scrollTo(0, 0); document.querySelector('[data-act=topics]').click(); return 1"); shot(c, "03-topics")
        c.eval("document.querySelector('.ru-posters.all .ru-poster[data-topic=\"World\"]').click(); return 1"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-tgrid .ru-cat[data-deck=height]').click(); return 1"); shot(c, "04-sheet")
        F.fresh(c, extra=lived); time.sleep(0.8)
        F.play_way(c, "classic", "height"); F.wait_state(c, "ready")
        for _ in range(3): F.place(c, True, 1.2)
        shot(c, "05-rank")
        F.fresh(c, extra=lived); time.sleep(0.8)
        F.play_way(c, "rush", "height"); F.wait_state(c, "tot"); time.sleep(0.6)
        for k in range(2):
            a, b = F.tot_cards(c); hi = a if F.CARD[a][1]["value"] > F.CARD[b][1]["value"] else b
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); time.sleep(1.2)
        shot(c, "06-rush")
        for tab, n in (("learned", "07-history"), ("friends", "08-friends"), ("you", "09-you")):
            F.fresh(c, extra=lived); time.sleep(0.6)
            c.eval("document.querySelector('.ru-tab[data-tab=%s]').click(); return 1" % tab); shot(c, n)
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); shot(c, "10-settings")
finally:
    F.stop_server()
print("tour done")
