"""python3 test/move.py -- the move from triviw.vercel.app to Skala's own address (11 Nov 2026, his words: "triviw.vercel.app
must keep working and send people to the new address, with a one-tap move of their streak and records").
Two addresses on this Mac stand in for the two: 127.0.0.1 is the old one, localhost the new (each keeps its own saved
progress, as two web addresses do). The site is built for the test with SKALA_HOME and SKALA_MOVE_FROM, then built
again plain.
  1. With a streak on the old address: one card, "Triviw is now Skala"; one tap carries the streak, the bests and the
     notebook to the new address, and the address is tidied.
  2. Not now: the old address keeps working, and asks again another day.
  3. With nothing to carry: a link to the old address goes straight to the same link on the new one.
  4. Played on both: the move keeps the better streak and the better bests."""
import os, sys, time, json, subprocess, threading, http.server, socketserver, functools
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome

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

try:
    build({"SKALA_HOME": NEW, "SKALA_MOVE_FROM": "127.0.0.1"})
    with Chrome(390, 844, mobile=True) as c:
        streak = {"n": 12, "last": None, "best": 15, "freezes": 1, "played": [], "frozen": []}
        seed(c, NEW, {})  # the new address: nothing yet
        seed(c, OLD, {"streak": streak, "stats": {"games": 30, "tiles": 300, "right": 250}, "best:normal": 9, "rush2:best:normal:height": 21,
                      "notes": {"height-3": {"d": "height", "m": 2, "at": 0, "ok": False}}, "seen:height:normal": ["height-1"] * 50, "dlAsked": "later"})
        c.goto(OLD, settle=1.2)
        say("the old address shows one card: Triviw is now Skala", wait(c, lambda: state(c) == "move") and "Triviw is now Skala" in c.eval("return document.body.innerText"))
        say("  it names the streak that comes along", "12-day streak" in c.eval("return document.body.innerText"))
        c.shot(os.path.join(REPO, "test", "out", "move-card.png"))
        c.eval("document.querySelector('[data-act=move]').click(); return 1")
        say("one tap goes to the new address", wait(c, lambda: c.eval("return location.host") == "localhost:%d" % port and state(c) == "home"))
        say("  and the address is tidied (nothing after a #)", c.eval("return location.hash") == "")
        say("  the streak came along", (get(c, "streak") or {}).get("n") == 12)
        say("  the bests came along", get(c, "best:normal") == 9 and get(c, "rush2:best:normal:height") == 21)
        say("  the notebook came along", "height-3" in (get(c, "notes") or {}))
        say("  the long list of tiles already seen stayed behind", get(c, "seen:height:normal") is None)
        # 2. Not now.
        seed(c, OLD, {"streak": streak, "stats": {"games": 30, "tiles": 300, "right": 250}, "dlAsked": "later"})
        c.goto(OLD, settle=1.2); wait(c, lambda: state(c) == "move")
        c.eval("document.querySelector('[data-act=move-later]').click(); return 1")
        say("Not now: the old address keeps working", wait(c, lambda: state(c) == "home") and c.eval("return location.host").startswith("127.0.0.1"))
        c.goto(OLD + "?go=learned", settle=1.2)
        say("  and doesn't ask again in the same visit", wait(c, lambda: state(c) in ("notes", "learned")) is not None and state(c) != "move")
        # 3. Nothing to carry: straight to the same link on the new address.
        seed(c, OLD, {})
        c.goto(OLD + "?p=today", settle=1.5)
        say("with nothing to carry, a link to the old address opens the same link on the new one (today's puzzle)", wait(c, lambda: c.eval("return location.host") == "localhost:%d" % port and state(c) == "ready" and c.eval("return !!document.querySelector('.ru-game')")))
        # 4. Played on both: the better of each.
        seed(c, NEW, {"streak": {"n": 3, "last": None, "best": 20, "freezes": 0, "played": [], "frozen": []}, "stats": {"games": 5, "tiles": 40, "right": 30}, "best:normal": 14, "dlAsked": "later"})
        seed(c, OLD, {"streak": streak, "stats": {"games": 30, "tiles": 300, "right": 250}, "best:normal": 9, "best:hard": 4, "dlAsked": "later"})
        c.goto(OLD, settle=1.2); wait(c, lambda: state(c) == "move")
        c.eval("document.querySelector('[data-act=move]').click(); return 1")
        wait(c, lambda: c.eval("return location.host") == "localhost:%d" % port and state(c) == "home")
        s = get(c, "streak") or {}
        say("played on both: the longer streak wins, the best streak is kept", s.get("n") == 12 and s.get("best") == 20, s)
        say("  each best is the better of the two, and one only the old address had arrives", get(c, "best:normal") == 14 and get(c, "best:hard") == 4)
finally:
    build()
    srv.shutdown()
print("ALL GOOD" if ok else "SOMETHING FAILED")
