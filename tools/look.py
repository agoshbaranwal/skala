# Quick looks while building (Round 27): photographs chosen screens as a returning player with pictures on.
#   TEST_DB=triviw_look python3 tools/look.py rush rank home [--w 390] [--dark] [--nopics] [--out name]
# Pictures: test/out/look/<name>-<screen>.png
import sys, os, time, json, datetime as dt
args = sys.argv[1:]
def opt(k, d=None):
    if k in args: i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return v
    return d
def flag(k):
    if k in args: args.remove(k); return True
    return False
W = int(opt("--w", "390")); H = int(opt("--h", "844")); NAME = opt("--out", "now"); DARK = flag("--dark"); NOPICS = flag("--nopics"); LANG = opt("--lang")
sys.argv = ["final.py"]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "test")); sys.path.insert(0, os.path.join(REPO, "tools"))
os.chdir(REPO)
import final as F
from cdp import Chrome
import cdp as _cdp
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT = (_cdp.INIT_SCRIPT or "") + TERMS_SEED
OUT = os.path.join(REPO, "test", "out", "look") + "/"; os.makedirs(OUT, exist_ok=True)
today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
lived = {"streak": {"n": 12, "last": d(1), "best": 20, "freezes": 2, "played": [d(k) for k in range(1, 13)], "frozen": []},
         "recent": ["height", "boxoffice", "speed"], "best:normal:height": 16, "best:normal:speed": 11, "best:normal": 16, "rush2:best:normal:height": 19,
         "stats": {"games": 64, "tiles": 700, "right": 520, "since": d(30)}, "installNudge": "done", "cookies": False, "hintsSeen": True,
         "album": {"height": {str(i): 1 for i in range(1, 30)}}, "pics": not NOPICS}
if DARK: lived["theme"] = "dark"
if LANG: lived["lang"] = LANG
def shot(c, n): time.sleep(0.6); c.shot(OUT + NAME + "-" + n + ".png"); print("  " + OUT + NAME + "-" + n + ".png")
def device():
    c = Chrome(W, H, mobile=W < 700)
    c.resize(W, H, mobile=W < 700, dpr=2 if W < 700 else 1)
    if W < 700: c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    return c
want = args or ["home", "rush", "rank"]
F.start_server()
try:
    with device() as c:
        for w in want:
            F.fresh(c, extra=lived); time.sleep(0.8)
            if w == "home":
                shot(c, "home"); c.eval("window.scrollTo(0, 900); document.querySelector('.ru-page') && document.querySelector('.ru-page').scrollBy(0, 900); return 1"); shot(c, "home2")
            elif w == "topics":
                c.eval("document.querySelector('[data-act=topics]').click(); return 1"); shot(c, "topics")
            elif w == "sheet":
                F.play_way.__wrapped__ if False else None
                c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
                c.eval("document.querySelector('.ru-posters.all .ru-poster[data-topic=\"World\"]').click(); return 1"); time.sleep(0.4)
                shot(c, "category"); c.eval("document.querySelector('.ru-tgrid .ru-cat[data-deck=height]').click(); return 1"); shot(c, "sheet")
            elif w in ("rush", "rushend"):
                F.play_way(c, "rush", "height"); F.wait_state(c, "tot"); time.sleep(0.6)
                shot(c, "rush0")
                for k in range(2 if w == "rush" else 1):
                    a, b = F.tot_cards(c); hi = a if F.CARD[a][1]["value"] > F.CARD[b][1]["value"] else b
                    c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); time.sleep(0.12 if k == 1 else 1.2)
                shot(c, "rush1")
                a, b = F.tot_cards(c); lo = a if F.CARD[a][1]["value"] < F.CARD[b][1]["value"] else b
                c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); time.sleep(0.1); shot(c, "rush-wrong")
                if w == "rushend":
                    time.sleep(62); shot(c, "rush-end0")
                    c.eval("const b = [...document.querySelectorAll('button')].find(x => /Continue/.test(x.textContent)); if (b) b.click(); return 1"); time.sleep(0.8); shot(c, "rush-end")
            elif w in ("fastest", "groups", "real", "survival"):
                c.eval("localStorage.setItem('rankup:rankup:way', JSON.stringify(%s)); return 1" % json.dumps(w))
                F.fresh(c, extra=dict(lived, way=w)); time.sleep(0.6)
                c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
                c.eval("document.querySelector('.ru-posters.all .ru-poster[data-topic=\"World\"]').click(); return 1"); time.sleep(0.4)
                c.eval("document.querySelector('.ru-tgrid .ru-cat[data-deck=height]').click(); return 1"); time.sleep(0.5)
                shot(c, w + "-sheet")
                c.eval("document.querySelector('.ru-psway[data-way=%s]').click(); document.querySelector('[data-act=play]').click(); return 1" % w); time.sleep(1.4)
                shot(c, w + "0")
                if w == "fastest":
                    ids = c.eval("return [...document.querySelectorAll('.ru-fftile')].map(b => b.dataset.card)")
                    ids.sort(key=lambda i: -F.CARD[i][1]["value"])
                    for i in ids[:3]: c.eval("document.querySelector(\".ru-fftile[data-card='%s']\").click(); return 1" % i); time.sleep(0.15)
                    shot(c, w + "1")
                    c.eval("document.querySelector(\".ru-fftile[data-card='%s']\").click(); document.querySelector('.ru-fflock').click(); return 1" % ids[3]); time.sleep(0.5); shot(c, w + "2")
                elif w == "groups":
                    ids = c.eval("return [...document.querySelectorAll('.ru-gtile')].map(b => b.dataset.card)")
                    ids.sort(key=lambda i: -F.CARD[i][1]["value"])
                    for i in ids[:4]: c.eval("document.querySelector(\".ru-gtile[data-card='%s']\").click(); return 1" % i); time.sleep(0.12)
                    c.eval("document.querySelector('[data-act=check]').click(); return 1"); time.sleep(0.6); shot(c, w + "1")
                    for i in ids[5:9]: c.eval("document.querySelector(\".ru-gtile[data-card='%s']\").click(); return 1" % i); time.sleep(0.12)
                    shot(c, w + "2")
                elif w == "real":
                    c.eval("document.querySelector('.ru-realopt:not([data-real])').click(); return 1"); time.sleep(0.6); shot(c, w + "1")
                elif w == "survival":
                    a, b = F.tot_cards(c); lo = a if F.CARD[a][1]["value"] < F.CARD[b][1]["value"] else b
                    c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); time.sleep(1.0); shot(c, w + "1")
            elif w == "rankend":
                F.play_way(c, "classic", "height"); F.wait_state(c, "ready")
                for _ in range(12):
                    if c.eval("return document.querySelector('.ru').dataset.state") in ("over",): break
                    F.place(c, False, 1.0)
                time.sleep(1.5); shot(c, "rank-end0")
                c.eval("const b = [...document.querySelectorAll('button')].find(x => /Continue/.test(x.textContent)); if (b) b.click(); return 1"); time.sleep(0.8); shot(c, "rank-end")
            elif w == "rank":
                F.play_way(c, "classic", "height"); F.wait_state(c, "ready")
                shot(c, "rank0")
                for _ in range(4): F.place(c, True, 1.2)
                shot(c, "rank4")
            elif w in ("history", "friends", "you"):
                tab = {"history": "learned"}.get(w, w)
                c.eval("document.querySelector('.ru-tab[data-tab=%s]').click(); return 1" % tab); shot(c, w)
            elif w == "settings":
                c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.3)
                c.eval("document.querySelector('[data-act=settings]').click(); return 1"); shot(c, "settings")
finally:
    F.stop_server()
