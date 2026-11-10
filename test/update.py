"""python3 test/update.py -- two versions of the site, served locally: does a page left open move to the newer one, and never mid-game?"""
import sys, os, shutil, threading, http.server, socketserver, time, re, functools
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
from cdp import Chrome
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "test", "out"); D = os.path.join(S, "served-update")
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(os.path.join(REPO, "site"), D)
class Q(http.server.SimpleHTTPRequestHandler):
    def end_headers(s): s.send_header("Cache-Control", "no-cache"); super().end_headers()
    def log_message(s, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=D)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/" % port
def bump(tag):
    for f in ("index.html", "sw.js"):
        p = os.path.join(D, f); t = open(p).read()
        t = re.sub(r"rankup\.js\?v=\w+", "rankup.js?v=" + tag, t); t = re.sub(r'const CACHE = "[^"]*"', 'const CACHE = "rankup-' + tag + '"', t)
        open(p, "w").write(t)
stamp = lambda c: c.eval("const s = document.querySelector('script[src*=\"rankup.js?v=\"]'); return s ? s.src.split('v=')[1] : null")
def wait(c, fn, secs=12):
    t0 = time.time()
    while time.time() - t0 < secs:
        v = fn()
        if v: return v
        time.sleep(0.3)
    return None
ok = True
def say(n, g, d=""):
    global ok; ok = ok and bool(g); print(("  ok   " if g else "  FAIL ") + n + ("  " + str(d) if d != "" else ""))
with Chrome(390, 844, mobile=True) as c:
    c.goto(URL + "config.js", settle=0.1); c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen','true'); localStorage.setItem('rankup:rankup:dlAsked','\"later\"'); return 1")
    c.goto(URL, settle=2.5); c.goto(URL, settle=2.5)
    say("the offline copy controls the page", wait(c, lambda: c.eval("return !!navigator.serviceWorker.controller")))
    v1 = stamp(c)
    # 1. A newer version arrives while the page sits on the home screen: coming back to it moves to the new one.
    bump("newversion1")
    c.eval("document.dispatchEvent(new Event('visibilitychange')); return 1")
    got = wait(c, lambda: stamp(c) == "newversion1" and c.eval("const r = document.querySelector('.ru'); return !!r && r.dataset.state === 'home'"), 15)
    say("on the home screen, coming back moves to the newer version", got, (v1, stamp(c)))
    # 2. A newer version arrives in the middle of a game: it waits for the game to end.
    c.eval("document.querySelector('.ru-region:not(.ru-quickrow) .ru-cat[data-deck=height]').click(); return 1"); time.sleep(1.2)
    state0 = c.eval("return document.querySelector('.ru').dataset.state")
    bump("newversion2")
    c.eval("document.dispatchEvent(new Event('visibilitychange')); return 1"); time.sleep(6)
    say("mid-game it doesn't reload", stamp(c) == "newversion1" and c.eval("return document.querySelector('.ru').dataset.state") == state0, (state0, stamp(c)))
    c.eval("document.querySelector('[data-act=exit]').click(); return 1")
    got = wait(c, lambda: stamp(c) == "newversion2", 12)
    say("back on the home screen, it moves to the newer version", got, stamp(c))
    # 3. Nothing new: no reload.
    c.eval("window.__mark = 1; document.dispatchEvent(new Event('visibilitychange')); return 1"); time.sleep(5)
    say("with nothing newer, the page stays as it is", c.eval("return window.__mark === 1"))
srv.shutdown()
print("ALL GOOD" if ok else "SOMETHING FAILED")
