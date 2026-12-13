"""python3 test/update.py [old-commit] -- does every phone move to the newest version? (11 Nov 2026: his Android kept an old
version until he cleared it; his brother's iPhone updated.) Two versions of the site are served from this Mac: the one a
phone already has (built from [old-commit], default: the last commit before this file's fix) and this checkout's site/.
  1. A page left open moves to the newer one on the home screen, never mid-game, and stays put when nothing is newer.
  2. A phone on the old version gets the new one when it opens the game again, on an ordinary connection.
  3. ... and when one of the files fails to save on a poor connection.
  4. ... and when the page answers slowly (over the 4 seconds after which the saved copy fills in)."""
import sys, os, shutil, threading, http.server, socketserver, time, re, functools, subprocess
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome
import cdp as _cdp
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT = (_cdp.INIT_SCRIPT or "") + TERMS_SEED
OLD = sys.argv[1] if len(sys.argv) > 1 else "7a5fcf2"  # Round 9: what his Android showed (Classic, Rush, Higher)
OUT = os.path.join(REPO, "test", "out", "update"); os.makedirs(OUT, exist_ok=True)
D = os.path.join(OUT, "served")
state = {"slow": 0, "missing": None}
class Q(http.server.SimpleHTTPRequestHandler):
    def end_headers(s): s.send_header("Cache-Control", "no-cache"); super().end_headers()
    def log_message(s, *a): pass
    def do_GET(s):
        path = s.path.split("?")[0]
        if state["missing"] and path.endswith(state["missing"]): s.send_error(503); return  # a poor connection loses one file
        if state["slow"] and path in ("/", "/index.html", "/reset.html"): time.sleep(state["slow"])
        return super().do_GET()
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=D)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/" % port

def serve_old():
    """The site as a phone already has it: the files of OLD, as committed (index.html, sw.js, dist/ carry their stamps)."""
    if os.path.exists(D): shutil.rmtree(D)
    shutil.copytree(os.path.join(REPO, "site"), D)  # icons, fonts, pages
    for f in ("index.html", "sw.js", "config.js", "dist/rankup.js", "dist/rankup.css", "dist/decks.json"):
        try: data = subprocess.run(["git", "-C", REPO, "show", OLD + ":" + f], capture_output=True, check=True).stdout
        except subprocess.CalledProcessError: continue
        open(os.path.join(D, f), "wb").write(data)
def serve_new():
    for f in ("index.html", "sw.js", "dist/rankup.js", "dist/rankup.css", "dist/decks.json"):
        shutil.copy(os.path.join(REPO, "site", f), os.path.join(D, f))
    if os.environ.get("PLANT_OLD"):  # the faults check: the offline copy as it was before this fix must get stuck here
        p = os.path.join(D, "sw.js"); t = open(p).read()
        t = t.replace("caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null)))).then(() => self.skipWaiting())", "caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())")
        open(p, "w").write(t)
def bump(tag):  # a next version, for the page-left-open cases
    for f in ("index.html", "sw.js"):
        p = os.path.join(D, f); t = open(p).read()
        t = re.sub(r'<meta name="triviw-version" content="\w*">', '<meta name="triviw-version" content="' + tag + '">', t, count=1); t = re.sub(r'const CACHE = "[^"]*"', 'const CACHE = "rankup-' + tag + '"', t)
        open(p, "w").write(t)
NEW = re.search(r'<meta name="triviw-version" content="(\w+)">', open(os.path.join(REPO, "site", "index.html")).read()).group(1)
# A version is the page's own fingerprint; a page from before fingerprints is told apart by its game file's stamp.
stamp = lambda c: c.eval("const m = document.querySelector('meta[name=\"triviw-version\"]'); if (m) return m.content; const s = document.querySelector('script[src*=\"rankup.js?v=\"]'); return s ? 'old-' + s.src.split('v=')[1] : null")
home = lambda c: c.eval("const r = document.querySelector('.ru'); return !!r && r.dataset.state === 'home'")
def wait(fn, secs=12):
    t0 = time.time()
    while time.time() - t0 < secs:
        try:
            v = fn()
            if v: return v
        except Exception: pass
        time.sleep(0.3)
    return None
ok = True
def say(n, g, d=""):
    global ok; ok = ok and bool(g); print(("  ok   " if g else "  FAIL ") + n + ("  " + str(d) if d != "" else ""), flush=True)
def phone_on_old(c):
    """A phone that played the old version: its offline copy saved, its streak kept."""
    serve_old(); state.update(slow=0, missing=None)
    c.goto(URL + "config.js", settle=0.1)
    c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen','true'); localStorage.setItem('rankup:rankup:dlAsked','\"later\"'); localStorage.setItem('rankup:rankup:streak', JSON.stringify({n: 9, last: null, best: 9, freezes: 1, played: [], frozen: []})); return 1")
    c.goto(URL, settle=2.5); c.goto(URL, settle=2.5)
    return wait(lambda: c.eval("return !!navigator.serviceWorker.controller")) and stamp(c)
def reopen(c, times):
    """Opening the game again, as a person would (a new visit each time), until the newest version shows."""
    for i in range(times):
        c.goto("about:blank", settle=0.2); c.goto(URL, settle=1.0)
        if wait(lambda: stamp(c) == NEW and home(c), 12): return i + 1
    return None
streak = lambda c: c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:streak')).n")

# 2-4: a phone on the old version, then the new one goes live.
for case, setup in (("on an ordinary connection", {}), ("when one file fails to save", {"missing": "rubik-latin-ext-wght-normal.woff2"}),
                    ("when the page answers slowly (6 s)", {"slow": 6}),
                    ("when the page is slow and a file fails too", {"slow": 6, "missing": "rubik-latin-ext-wght-normal.woff2"})):
    with Chrome(390, 844, mobile=True) as c:
        old = phone_on_old(c)
        serve_new(); state.update(setup)
        n = reopen(c, 4)
        say("a phone on the old version (%s) gets the newest %s" % (old, case), n, "opened %s times" % n)
        say("  and keeps its streak", n and streak(c) == 9)
# 1: a page left open, on the newest version, when a later one goes live.
with Chrome(390, 844, mobile=True) as c:
    serve_old(); serve_new(); state.update(slow=0, missing=None)
    c.goto(URL + "config.js", settle=0.1); c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen','true'); localStorage.setItem('rankup:rankup:dlAsked','\"later\"'); return 1")
    c.goto(URL, settle=2.5); c.goto(URL, settle=2.5)
    wait(lambda: c.eval("return !!navigator.serviceWorker.controller"))
    bump("next1"); c.eval("document.dispatchEvent(new Event('visibilitychange')); return 1")
    say("a page left open on the home screen moves to the next version when it comes back", wait(lambda: stamp(c) == "next1" and home(c), 15), stamp(c))
    c.eval("document.querySelector('[data-act=topics]').click(); document.querySelector('.ru-regions .ru-cat[data-deck=height]').click(); document.querySelector('.ru-psplay').click(); return 1"); time.sleep(1.2)
    st0 = c.eval("return document.querySelector('.ru').dataset.state")
    bump("next2"); c.eval("document.dispatchEvent(new Event('visibilitychange')); return 1"); time.sleep(6)
    say("mid-game it doesn't reload", stamp(c) == "next1" and c.eval("return document.querySelector('.ru').dataset.state") == st0, (st0, stamp(c)))
    c.eval("document.querySelector('[data-act=exit]').click(); return 1")
    say("back on the home screen it moves to the next version", wait(lambda: stamp(c) == "next2", 12), stamp(c))
    c.eval("window.__mark = 1; document.dispatchEvent(new Event('visibilitychange')); return 1"); time.sleep(5)
    say("with nothing newer, the page stays as it is", c.eval("return window.__mark === 1"))
srv.shutdown()
print("ALL GOOD" if ok else "SOMETHING FAILED")
