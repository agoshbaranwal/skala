"""python3 test/move.py -- the move from triviw.vercel.app to Skala's own address, playskala.vercel.app (11 Nov 2026).
His words: "triviw.vercel.app must keep working and send people to the new address", then the same evening: no one cares
about the streak line yet; show "Triviw is now Skala" only to people who played before, else nothing.
Two addresses on this Mac stand in for the two: 127.0.0.1 is the old one, localhost the new (each keeps its own saved
progress, as two web addresses do). The site is built for the test with SKALA_HOME and SKALA_MOVE_FROM, then built
again plain.
  1. Played on the old address: straight to the new one, no card and no tap; the streak, bests, notebook and the
     device's code come along; the address is tidied; "Triviw is now Skala" shows once, and not on the next visit.
  2. Visited but never played: straight to the same link on the new address, the device's code along, no message.
  3. Nothing saved at all: straight to the same link on the new address, no message.
  4. Played on both: the better streak and the better bests.
  5. An old analytics link on the old address opens the dashboard on the new one, key and all.
  6. An app installed from the old address stays there, as an app."""
import os, sys, time, json, subprocess, threading, http.server, socketserver, functools
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome
import cdp as _cdp
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT = (_cdp.INIT_SCRIPT or "") + TERMS_SEED

def build(env=None):
    subprocess.run(["node", "scripts/build.mjs"], cwd=REPO, env=dict(os.environ, **(env or {})), check=True, capture_output=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(s, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=os.path.join(REPO, "site"))); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
OLD, NEW = "http://127.0.0.1:%d/" % port, "http://localhost:%d/" % port

ok = True
def say(n, g, d=""):
    global ok; ok = ok and bool(g); print(("  ok   " if g else "  FAIL ") + n + ("  " + str(d) if d != "" else ""), flush=True)
def state(c): return c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : null")
def wait(c, fn, secs=8):
    t0 = time.time()
    while time.time() - t0 < secs:
        try:
            v = fn()
            if v: return v
        except Exception: pass
        time.sleep(0.2)
    return None
def seed(c, base, items):
    c.goto(base + "config.js", settle=0.1)
    c.eval("localStorage.clear(); sessionStorage.clear(); " + "".join("localStorage.setItem(%s, %s);" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))) for k, v in items.items()) + " return 1")
def get(c, k): return c.eval("const v = localStorage.getItem(%s); return v === null ? null : JSON.parse(v)" % json.dumps("rankup:rankup:" + k))

def toast(c): return c.eval("const t = document.querySelector('.ru-toast'); return t ? t.textContent : ''")
NEWHOST = "localhost:%d" % port
try:
    build({"SKALA_HOME": NEW, "SKALA_MOVE_FROM": "127.0.0.1"})
    with Chrome(390, 844, mobile=True) as c:
        streak = {"n": 12, "last": None, "best": 15, "freezes": 1, "played": [], "frozen": []}
        seed(c, NEW, {})  # the new address: nothing yet
        seed(c, OLD, {"streak": streak, "stats": {"games": 30, "tiles": 300, "right": 250}, "best:normal": 9, "rush2:best:normal:height": 21, "dev": "abcd1234",
                      "notes": {"height-3": {"d": "height", "m": 2, "at": 0, "ok": False}}, "seen:height:normal": ["height-1"] * 50, "dlAsked": "later"})
        c.goto(OLD, settle=0.3)
        landed = wait(c, lambda: c.eval("return location.host") == NEWHOST and state(c) == "home")
        say("played on the old address: straight to the new one, nothing to tap", landed)
        say("  it says Triviw is now Skala", wait(c, lambda: toast(c) == "Triviw is now Skala", 4), toast(c))
        c.shot(os.path.join(REPO, "test", "out", "move-toast.png"))
        say("  the address is tidied (nothing after a #)", c.eval("return location.hash") == "")
        say("  the streak came along", (get(c, "streak") or {}).get("n") == 12)
        say("  the bests came along", get(c, "best:normal") == 9 and get(c, "rush2:best:normal:height") == 21)
        say("  the notebook came along", "height-3" in (get(c, "notes") or {}))
        say("  the device's own code came along (the analytics see one player, not a new one)", get(c, "dev") == "abcd1234")
        say("  the long list of tiles already seen stayed behind", get(c, "seen:height:normal") is None)
        c.goto(NEW, settle=1.5)
        say("  the next visit says nothing", wait(c, lambda: state(c) == "home") and toast(c) == "")
        # 2. Visited, never played.
        seed(c, NEW, {})
        seed(c, OLD, {"dev": "vvvv1111", "seen": "2026-11-10", "dlAsked": "later"})
        c.goto(OLD + "?p=today", settle=0.3)
        say("visited, never played: straight to the same link on the new address (today's puzzle)", wait(c, lambda: c.eval("return location.host") == NEWHOST and state(c) == "ready"))
        say("  with its device code, and no message", get(c, "dev") == "vvvv1111" and toast(c) == "")
        # 3. Nothing saved at all.
        seed(c, NEW, {})
        seed(c, OLD, {})
        c.goto(OLD + "?p=today", settle=0.3)
        say("nothing saved: straight to the same link on the new address", wait(c, lambda: c.eval("return location.host") == NEWHOST and state(c) == "ready" and c.eval("return !!document.querySelector('.ru-game')")))
        time.sleep(1); say("  and no message", toast(c) == "")
        # 4. Played on both: the better of each.
        seed(c, NEW, {"streak": {"n": 3, "last": None, "best": 20, "freezes": 0, "played": [], "frozen": []}, "stats": {"games": 5, "tiles": 40, "right": 30}, "best:normal": 14, "dlAsked": "later"})
        seed(c, OLD, {"streak": streak, "stats": {"games": 30, "tiles": 300, "right": 250}, "best:normal": 9, "best:hard": 4, "dlAsked": "later"})
        c.goto(OLD, settle=0.3)
        wait(c, lambda: c.eval("return location.host") == NEWHOST and state(c) == "home")
        s = get(c, "streak") or {}
        say("played on both: the longer streak wins, the best streak is kept", s.get("n") == 12 and s.get("best") == 20, s)
        say("  each best is the better of the two, and one only the old address had arrives", get(c, "best:normal") == 14 and get(c, "best:hard") == 4)
        # 5. The old analytics link.
        c.goto(OLD + "counts.html#key=abc", settle=0.3)
        say("an old analytics link on the old address opens the dashboard on the new one, key and all",
            wait(c, lambda: c.eval("return location.host") == NEWHOST and c.eval("return location.pathname") == "/analytics.html") and c.eval("return document.getElementById('key').value") == "abc")
    # 6. An app installed from the old address stays there (his note, 11 Nov 2026: "When I am opening my installed app, I
    #    see the web version"): sent to another address, a phone shows it as a web page with a browser bar.
    with Chrome(390, 844, mobile=True) as c:
        c.send("Page.enable")
        c.send("Page.addScriptToEvaluateOnNewDocument", source="const __mm = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : __mm(q);")
        seed(c, OLD, {"streak": {"n": 4, "last": None, "best": 4, "freezes": 0, "played": [], "frozen": []}, "stats": {"games": 6, "tiles": 40, "right": 30}, "dlAsked": "later"})
        c.goto(OLD + "?from=app", settle=1.5)
        say("an app installed from the old address opens as itself, with its progress, and stays there",
            wait(c, lambda: state(c) == "home") and c.eval("return location.host").startswith("127.0.0.1") and (get(c, "streak") or {}).get("n") == 4)
finally:
    build()
    srv.shutdown()
print("ALL GOOD" if ok else "SOMETHING FAILED")
