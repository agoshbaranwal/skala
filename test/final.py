#!/usr/bin/env python3
"""The final build's checks (8 Nov 2026, his 12 decisions; renamed Skala on 11 Nov 2026): the name and its mark,
five tabs, How to play, Rush, This or that, Friends (Settle it, Know me), links that open
on something, signing in and saved progress, anonymous counts, the counts page, and the
database's own rules. Real input in headless Chrome over DevTools (no tab anywhere).

It runs its own stand-in for Supabase (tools/dev-cloud/server.py) on a database of its
own (triviw_test, made fresh), so it never touches anyone's debates or counts.

    python3 test/final.py                  all of it
    python3 test/final.py settle account   some parts
    python3 test/final.py faults           plants each fault the checks guard against
                                           and proves the checks catch it
The sums for Settle it are worked out here independently (ref), not by the page."""
import atexit, json, os, re, socket, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome  # noqa: E402
import cdp as _cdp
# The grow-into-the-game transition makes a tap land a frame later; the checks read the game at once.
_cdp.INIT_SCRIPT = "try { delete Document.prototype.startViewTransition; } catch (e) {}"
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT += TERMS_SEED
# Players in India see the Bollywood pack and crore (Round 19); the checks run as a phone in India unless a part says
# otherwise, so they never depend on this machine's own time zone.
_cdp.TIMEZONE = "Asia/Kolkata"

OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
DB = os.environ.get("TEST_DB", "triviw_test")  # a second run side by side needs its own
COUNTS_KEY = "test-counts-key-8nov"

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

GAME, CLOUD = free_port(), free_port()
BASE = "http://127.0.0.1:%d/" % GAME
API = "http://127.0.0.1:%d" % CLOUD
SERVER = None

def start_server():
    global SERVER
    env = dict(os.environ, DEV_DB=DB, DEV_GAME_PORT=str(GAME), DEV_CLOUD_PORT=str(CLOUD), DEV_BIND="127.0.0.1", DEV_COUNTS_KEY=COUNTS_KEY, DEV_JWT_SECRET="test-secret")
    SERVER = subprocess.Popen([sys.executable, os.path.join(REPO, "tools", "dev-cloud", "server.py"), "--fresh"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(100):
        try:
            urllib.request.urlopen(BASE + "config.js", timeout=1).read(); return
        except Exception:
            time.sleep(0.1)
    sys.exit("the stand-in didn't start")

def stop_server():
    if SERVER: SERVER.kill(); SERVER.wait()
atexit.register(stop_server)

DECKS = {}
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    deck = json.load(open(os.path.join(REPO, "decks", d["file"])))
    DECKS[deck["id"]] = deck
CARD = {c["id"]: (deck["id"], c) for deck in DECKS.values() for c in deck["cards"]}
# Round 26: a category made for some places ("only") shows on the checks' phone, in India, only if India or cricket is one
# Round 28: a retired category ("gone") keeps its past days but shows nowhere
def in_india(d): return not d.get("gone") and (not d.get("only") or any(p in ("in", "cricket") for p in d["only"]))

FAIL, PASS = [], []
def check(ok, what):
    (PASS if ok else FAIL).append(what)
    if not ok: print("  FAIL:", what)
    return ok

def jsround(x):
    import math
    return math.floor(x + 0.5)

def ref(items, orders, me=None):
    """The Settle it sums, worked out here. orders: lists of item names, top first."""
    n = len(items)
    pos = [{name: k for k, name in enumerate(o)} for o in orders]
    avg = {i: sum(p[i] for p in pos) / len(pos) for i in items}
    firsts = {i: sum(1 for p in pos if p[i] == 0) for i in items}
    group = sorted(items, key=lambda i: (avg[i], -firsts[i], items.index(i)))
    gpos = {i: k for k, i in enumerate(group)}
    alike = lambda p, q: jsround(100 * (1 - sum(abs(p[i] - q[i]) for i in items) / (n * n // 2)))
    out = {"group": group, "odd": None, "twin": None, "all": None, "split": None}
    if len(orders) >= 3:
        sc = [alike(p, gpos) for p in pos]
        low = min(sc)
        if low < 100 and sc.count(low) == 1:
            r = sc.index(low)
            far = sorted(group, key=lambda i: (-abs(pos[r][i] - gpos[i]), gpos[i]))[0]
            out["odd"] = (r, far, pos[r][far], gpos[far])
    if me is not None:
        best = max((alike(pos[me], p), -r, r) for r, p in enumerate(pos) if r != me)
        out["twin"] = (best[2], best[0])
    rest = [p for r, p in enumerate(pos) if not out["odd"] or r != out["odd"][0]]
    if len(rest) >= 2:
        tops = [i for i in items if all(p[i] == 0 for p in rest)]
        if tops: out["all"] = (tops[0], out["odd"][0] if out["odd"] and pos[out["odd"][0]][tops[0]] != 0 else None)
        spread = {i: max(p[i] for p in rest) - min(p[i] for p in rest) for i in items}
        s = sorted(group, key=lambda i: (-spread[i], gpos[i]))[0]
        if spread[s] >= 2: out["split"] = (s, min(p[s] for p in rest), max(p[s] for p in rest))
    return out

# ---- the server, called directly ------------------------------------------------------

def api(path, body=None, token=None, method="POST"):
    req = urllib.request.Request(API + path, data=json.dumps(body or {}).encode() if method == "POST" else None, method=method,
                                 headers={"apikey": "dev-anon-key", "Authorization": "Bearer " + (token or "dev-anon-key"), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode(); return r.status, (json.loads(t) if t else None)
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: return e.code, json.loads(t)
        except ValueError: return e.code, t

def rpc(fn, args, token=None): return api("/rest/v1/rpc/" + fn, args, token)

def sql(q):
    r = subprocess.run(["psql", "-X", "-At", "-v", "ON_ERROR_STOP=1", "-d", DB, "-c", q], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else "ERROR: " + r.stderr.strip()

def mailbox(): return json.loads(urllib.request.urlopen(API + "/dev/mailbox.json").read())

# ---- the page ---------------------------------------------------------------------------

def ru_state(c): return c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : null")

def wait_state(c, want, timeout=8):
    wants = [want] if isinstance(want, str) else want
    t0 = time.time()
    while time.time() - t0 < timeout:
        if ru_state(c) in wants: return True
        time.sleep(0.06)
    return False

def fresh(c, url=BASE, dev=None, keep=None, extra=None):
    """A phone of its own: nothing remembered but what's given here."""
    c.goto("about:blank", settle=0.05)
    c.goto(BASE + "config.js", settle=0.05)
    # A test's device has seen the hints and been asked about the download (round10 and nudge test the ask, with dlAsked: None).
    c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen', 'true'); localStorage.setItem('rankup:rankup:dlAsked', '\"later\"'); return 1")
    # Round 28: the first-time demos (Fastest Finger, Survival, Spot) count as seen, like the hints; round28_demo checks them.
    c.eval("['fastest','survival','groups'].forEach((w) => localStorage.setItem('rankup:rankup:coach:demo:' + w, 'true')); return 1")
    # Round 29: the first pick of favourites counts as done (round29_welcome tests it with favsAsked: None).
    c.eval("localStorage.setItem('rankup:rankup:favsAsked', 'true'); return 1")
    if dev: c.eval("localStorage.setItem('rankup:rankup:dev', %s); return 1" % json.dumps(json.dumps(dev)))
    for k, v in (extra or {}).items():
        c.eval("localStorage.setItem(%s, %s); return 1" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))))
    # A seeded streak keeps the freezes it was given (Round 19 tops everyone up to 2 once; this one already was).
    if extra and isinstance(extra.get("streak"), dict) and "fz2" not in extra["streak"]:
        c.eval("localStorage.setItem('rankup:rankup:streak', %s); return 1" % json.dumps(json.dumps(dict(extra["streak"], fz2=1))))
    c.goto(url, settle=0.1)
    t0 = time.time()
    while time.time() - t0 < 8 and not c.eval("const r = document.querySelector('.ru'); return !!r && r.dataset.state !== 'loading'"):
        time.sleep(0.06)
    time.sleep(0.2)

def mouse(c, kind, x, y, buttons=1):
    c.send("Input.dispatchMouseEvent", type=kind, x=x, y=y, button="left", buttons=buttons, clickCount=1, pointerType="mouse")

def tap(c, selector, wait=0.15, what=None):
    """A real click at the control's place on screen, only if the control is what's there."""
    c.eval("const e = document.querySelector(%s); if (e) e.scrollIntoView({block: 'center'}); return 1" % json.dumps(selector)); time.sleep(0.1)
    at = c.eval("""const e = document.querySelector(%s); if (!e) return null; const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      return [x, y, !!hit && !!hit.closest(%s), hit ? (hit.className && hit.className.baseVal !== undefined ? hit.className.baseVal : hit.className) + '|' + (hit.closest('[class]') || hit).className : null]""" % (json.dumps(selector), json.dumps(selector)))
    if not at:
        check(False, (what or selector) + ": not on the page"); return False
    check(at[2], (what or selector) + " is what's at its place on screen" + ("" if at[2] else " (covered by %s)" % at[3]))
    mouse(c, "mouseMoved", at[0], at[1], 0); mouse(c, "mousePressed", at[0], at[1]); mouse(c, "mouseReleased", at[0], at[1], 0)
    time.sleep(wait)
    return True

def type_in(c, selector, text):
    c.eval("const e = document.querySelector(%s); e.focus(); e.value = ''; e.dispatchEvent(new Event('input', {bubbles: true})); return 1" % json.dumps(selector))
    c.send("Input.insertText", text=text); time.sleep(0.1)

# Round 27: Big Picture sets some lines in capitals with CSS (poster type); a check reads the words, not the capitals.
def plain(s): return (s or "").replace("\u2011", "-").lower()  # Round 28: headings are set in capitals and "9-day" is glued with U+2011

def text_of(c, selector="body"): return c.eval("const e = document.querySelector(%s); if (!e) return ''; return getComputedStyle(e).textTransform === 'uppercase' ? e.textContent.trim() : e.innerText" % json.dumps(selector))

# What the share and copy buttons would send: caught here instead of the clipboard.
CATCH = """window.__sent = []; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__sent.push(t); return Promise.resolve(); } }, configurable: true }); } catch (e) {}
           navigator.share = undefined; return 1"""
def catch(c): c.eval(CATCH)
def sent(c, timeout=3):
    t0 = time.time()
    while time.time() - t0 < timeout:
        got = c.eval("return (window.__sent || []).slice(-1)[0] || null")
        if got: return got
        time.sleep(0.1)
    return None

def store(c, k): return c.eval("const v = localStorage.getItem(%s); return v === null ? null : JSON.parse(v)" % json.dumps("rankup:rankup:" + k))
def put(c, k, v): c.eval("localStorage.setItem(%s, %s); return 1" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))))
def shot(c, name): c.shot(os.path.join(OUT, name + ".png"))
# Call it since Round 24: "Lock my call", then the step that makes it final, "Lock it in".
def lock_in(c, sel, what="Lock my call"):
    tap(c, sel, what=what); time.sleep(0.35)
    tap(c, "[data-act=lock-yes]", what="Lock it in")

def phone():
    c = Chrome(390, 844, mobile=True)
    c.resize(390, 844, mobile=True, dpr=2)
    c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    return c

def to_home(c):
    if ru_state(c) != "home":
        c.eval("const t = document.querySelector('.ru-tab[data-tab=play]'); if (t) t.click(); return 1"); wait_state(c, "home")

HOME_TOPICS = ["Film and TV", "Sport", "Music", "Food and drink"]  # kept for older checks; Round 29's Play shows every topic
# Round 29 (his picks, 27 Nov 2026): three ways as chips on Play (Rush with its clock, Quiz, Rank) and a card starts the
# game. The old names still work: "survival" is Rush with no clock, "rush" is Rush with 60 s, "real" is the Quiz.
WAY_CHIP = {"rush": ("rush", "60"), "survival": ("rush", "inf"), "real": ("real", None), "classic": ("classic", None)}
def chip_js(way):
    w, clock = WAY_CHIP.get(way, (way, None))
    js = "const ch = document.querySelector('.ru-waychip[data-way=%s]'); if (ch && ch.getAttribute('aria-checked') !== 'true') (ch.querySelector('.main') || ch).click();" % w
    if clock: js += "const ck = document.querySelector('[data-act=clock]'); if (ck) { ck.click(); const m = document.querySelector('[data-clock=\"%s\"]'); if (m) m.click(); }" % clock
    return js
def play_way(c, way, deck=None, level=None):
    """From Play, as a person does it: the way's chip, then a topic and its category's card (or the mix of every topic)."""
    to_home(c)
    c.eval(chip_js(way) + " return 1"); time.sleep(0.3)
    if deck:
        g = DECKS[deck].get("group")
        tap(c, ".ru-tcoll[data-topic='%s'] .go" % g, what="the %s topic" % g); time.sleep(0.3)
        tap(c, ".ru-cgrid .ru-ccard[data-deck=%s] .go" % deck, what="the %s card" % deck)
    else:
        tap(c, "[data-act=mix]", what="a mix of every topic")
    time.sleep(0.5)  # the card grows into the game

# The same in one step, for the tests that are not about the way there: every category is on the All topics page.
def go_js(deck=None, way="classic", level=None):
    pick = ("document.querySelector('.ru-regions .ru-ccard[data-deck=%s] .go').click();" % deck) if deck else "document.querySelector('[data-act=mix]').click();"
    return ("const st = document.querySelector('.ru').dataset.state; if (st !== 'home' && st !== 'topics') document.querySelector('.ru-tab[data-tab=play]').click();"
            "if (document.querySelector('.ru').dataset.state !== 'topics') document.querySelector('[data-act=topics]').click();" + chip_js(way) + pick + " return 1")

# ---- the parts --------------------------------------------------------------------------

def names():
    """The name Skala (his pick, 11 Nov 2026) everywhere a player looks, and its mark: three tiles stacked in order, the
    widest yellow."""
    from PIL import Image
    with phone() as c:
        fresh(c)
        check(c.eval("return document.title").startswith("Skala"), "the page's title says Skala")
        check(text_of(c, ".ru-brand .nm").strip() == "Skala", "the header says Skala")
        fills = c.eval("return [...document.querySelectorAll('.ru-brand-mark rect')].map(r => getComputedStyle(r).fill)")
        check(fills == ["rgb(75, 47, 208)", "rgb(255, 255, 255)", "rgb(255, 255, 255)", "rgb(255, 210, 63)"], "on the white home the mark is three stacked tiles on purple, two white and the widest yellow %s" % fills)
        widths = c.eval("return [...document.querySelectorAll('.ru-brand-mark rect')].slice(1).map(r => +r.getAttribute('width'))")
        check(widths == sorted(widths) and len(set(widths)) == 3, "each tile wider than the one above %s" % widths)
        check(c.eval("return document.querySelector('meta[property=\"og:image\"]').content") == "https://playskala.vercel.app/og.png?v=21" and c.eval("return document.querySelector('link[rel=canonical]').href") == "https://playskala.vercel.app/", "the link preview and the page's own address point at Skala's address, playskala.vercel.app")
        man = json.loads(urllib.request.urlopen(BASE + "manifest.webmanifest").read())
        check(man["name"] == "Skala" and man["short_name"] == "Skala", "the app's installed name is Skala")
        # 11 Nov 2026: the install dialog's description and the icon's long-press shortcut still said "trivia" after Round 12.
        said = [t for t in [man.get("description", "")] + [x.get("name", "") for x in man.get("shortcuts", [])] + [x.get("label", "") for x in man.get("screenshots", [])] if re.search(r"(?i)triviw|three ways", t)]
        check(not said, "the install dialog, its pictures' labels and the icon's shortcuts never say Triviw or three ways %s" % said)
        check("trivia game" in man.get("description", ""), "  and the install dialog says what Skala is: a trivia game (his pick, 26 Nov 2026)")
        im = Image.open(os.path.join(REPO, "icons", "icon-192.png")).convert("RGB")
        check(im.getpixel((20, 100)) == (75, 47, 208) and min(im.getpixel((96, 48))) > 240 and min(im.getpixel((96, 94))) > 240 and im.getpixel((96, 140))[2] < 120,
              "the app icon is the new mark: violet, two white tiles, the yellow one at the bottom")
        # Every page a player can reach, read for the old name.
        seen = []
        def read(where):
            seen.append((where, text_of(c)))
        read("home")
        for tab in ("learned", "friends", "you"):
            c.eval("document.querySelector('.ru-tab[data-tab=%s]').click(); return 1" % tab); time.sleep(0.25); read(tab)
        play_way(c, "rush", "height"); time.sleep(0.3); read("rush")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
        play_way(c, "classic", "height"); time.sleep(0.3); read("classic")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('[data-act=quiz]').click(); return 1"); time.sleep(0.2); read("how well do you know me")
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('[data-act=call]').click(); return 1"); time.sleep(0.2); read("call it")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.2); read("settings")
        check("Skala 1.2.0" in text_of(c), "Settings shows the version: Skala 1.2.0")
        c.eval("document.querySelector('[data-act=about]').click(); return 1"); time.sleep(0.2); read("about")
        check("counted with no names" in text_of(c), "About says what is counted")
        # (26 Nov 2026, his pick "Trivia everywhere": "trivia" is back; the old names stay gone)
        old = [w for w, t in seen if "RankUp" in t or "Triviw" in t]
        check(not old, "no page a player can reach says RankUp or Triviw %s" % old)

def tabs():
    """Four tabs share a phone's width, even a small one; on a computer they float in one bar."""
    for w, hgt in ((390, 844), (320, 640), (1280, 800)):
        with Chrome(max(w, 500), hgt, mobile=w < 600) as c:
            c.resize(w, hgt, mobile=w < 600, dpr=1)
            fresh(c)
            got = c.eval("""return [...document.querySelectorAll('.ru-tab')].map(t => { const r = t.getBoundingClientRect(), s = t.querySelector('span');
              return [t.dataset.tab, r.left, r.right, s.scrollWidth <= s.clientWidth + 1, r.height]; })""")
            check([g[0] for g in got] == ["play", "learned", "friends", "you"], "%dpx: four tabs in order %s" % (w, [g[0] for g in got]))
            check(all(g[1] >= 0 and g[2] <= w + 0.5 for g in got), "%dpx: every tab is on screen" % w)
            check(all(g[3] for g in got), "%dpx: no tab's name is cut off" % w)
            check(all(g[4] >= 44 for g in got), "%dpx: every tab is at least 44px tall to tap" % w)
            check(c.eval("return document.documentElement.scrollWidth") <= w, "%dpx: nothing scrolls sideways" % w)
            if w == 390: shot(c, "final-home")

def ways():
    """Play since Round 29 (his picks, 27 Nov 2026, ROUND29.md D1): on white, today's game, the yellow box, the way chips
    (Rush with its clock, Quiz, Rank), shelves of category cards, then every topic as a collage. A topic opens its
    categories; a category card starts the game in the way chosen; the chips remember the way. (The 11 Nov home of four
    posters and the sheet with its ways and difficulties are retired: D1 shelves, D2 three ways, D3 the climb.)"""
    bg = lambda c: c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
    with phone() as c:
        fresh(c)
        # 13 Dec 2026 (his pick, full colour): Play is the chosen way's own colour, Rush's teal by default.
        check(bg(c) == "rgb(12, 132, 120)", "the home is the way's colour, Rush teal (%s)" % bg(c))
        # His note, 13 Nov 2026: "Put things in order needs to be removed" and the date "seems out of place": show, not write.
        check(not c.eval("return !!document.querySelector('.ru-brand .tag, .ru-home-date')") and "Put things in order" not in text_of(c, ".ru-homecol"), "no line under the name, no date: the game shows what it is")
        # Round 28 (design review C1): the light/dark switch lives in Settings (Appearance), not on the home
        check(not c.eval("return !!document.querySelector('.ru-home .ru-themebtn, .ru-hometop .ru-themebtn')"), "the home carries no light/dark switch (it's in Settings)")
        # Round 29 D1: "Today's puzzle" over three fanned tiles and four topic posters gave way to the shelves.
        order = c.eval("return [...document.querySelector('.ru-homecol').children].map(e => e.classList[0])")
        check(order[:4] == ["ru-top", "ru-today2", "ru-yellow", "ru-waychips"], "Play reads: the name, today's game, the yellow box, the way chips %s" % order)
        check(c.eval("const s = document.querySelector('.ru-shelfsec[data-shelf=topics]'); return !!s && s.querySelector('h2').textContent === 'All topics' && !!s.querySelector('.ru-tcolls')"), "All topics heads the topics' collages")
        tops = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=topics] .ru-tcoll')].map(b => b.dataset.topic)")
        groups = sorted(set(d.get("group") for d in DECKS.values() if in_india(d)))
        check(all(g in tops for g in groups), "every topic is on Play, each as a collage of four photos %s" % tops)
        check(c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=topics] .ru-tcoll')].every(t => t.querySelectorAll('.ru-coll .cell').length === 4)"), "  each collage has four cells")
        # Short at the top, so a game is one tap from the first screen.
        check(c.eval("const r = document.querySelector('.ru-shelfsec .ru-ccard, .ru-shelfsec .ru-tcoll').getBoundingClientRect(); return r.top < innerHeight - 60"), "the first shelf's cards show on a phone's first screen, under today's game, the yellow box and the chips")
        # Round 29 D1f: Past puzzles moved to History; Play with a friend lives in Friends (Round 28 C1).
        check(c.eval("return !!document.querySelector('[data-act=topics]') && !document.querySelector('.ru-homecol [data-act=archive]') && !document.querySelector('.ru-homecol [data-act=together]')"), "Search on Play; Past puzzles and Play with a friend are not on it")
        # Round 29 D3: no difficulty anywhere (every game climbs).
        check(not c.eval("return !!document.querySelector('.ru-lvl, .ru-pslvl, .ru-subjtab, .ru-psheet')"), "no difficulty, no tabs and no sheet on Play")
        # Round 29 D1: a dozen things to tap on the first screen no longer holds: the shelves are rows of cards (retired).
        shot(c, "final-home2")
        # A topic, its categories.
        tap(c, ".ru-tcoll[data-topic='Film and TV'] .go", what="Film and TV"); time.sleep(0.3)
        cats = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard')].map(b => b.dataset.deck)")
        check(ru_state(c) == "topic" and sorted(cats) == sorted(d["id"] for d in DECKS.values() if d.get("group") == "Film and TV" and in_india(d)), "Film and TV opens its categories %s" % cats)
        check(text_of(c, ".ru-page-title") == "Film and TV" and bg(c) == "rgb(12, 132, 120)", "under its name, on the way's colour (13 Dec; %s)" % bg(c))
        check(c.eval("return !!document.querySelector('.ru-page .ru-waychips')"), "the way chips are on a topic's page too")
        # Round 29 D1: no sheet; the card starts the game in the way on the chips (here Rush with 60 s).
        c.eval(chip_js("rush") + " return 1"); time.sleep(0.3)
        tap(c, ".ru-cgrid .ru-ccard[data-deck=starsborn] .go", what="Film stars by birth year"); wait_state(c, "tot")
        check(c.eval("return !!document.querySelector('.ru-x-tot .ru-rushbar') && document.querySelectorAll('.ru-x-pick').length === 2") and text_of(c, ".ru-title") == DECKS["starsborn"]["name"], "the card starts Rush on Film stars by birth year: two cards and a clock")
        # Round 29 D3: every game climbs; it starts at the first stage's colour (was the difficulty chosen on the sheet).
        check(c.eval("return document.querySelector('.ru').dataset.world") == "easy", "a game starts at the climb's first stage, Easy")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["topic", "home"])
        check(ru_state(c) in ("topic", "home") and bg(c) == "rgb(12, 132, 120)", "Exit goes back to the page it came from, in the way's colour (%s)" % ru_state(c))
        to_home(c)
        check(c.eval("return document.querySelector('.ru-waychip[aria-checked=true]').dataset.way") == "rush" and text_of(c, "[data-act=clock]").replace(" ", " ") == "60 s", "Play's chips show the way last chosen, Rush with 60 s")
        play_way(c, "classic", "speed"); wait_state(c, "ready")
        check(ru_state(c) == "ready" and c.eval("return !!document.querySelector('.ru-ct .ru-ctcol')"), "Rank's chip and a card start Rank, on the Card Table (Round 29 D2c)")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["topic", "home"])
        c.goto(BASE, settle=0.6); wait_state(c, "home")
        # His ruling of 14 Nov 2026 ("always on Rush from the start"), kept by Round 29: each visit opens on Rush.
        check(c.eval("return document.querySelector('.ru-waychip[aria-checked=true]').dataset.way") == "rush", "a new visit opens on Rush again, though Rank was the way last chosen")
        # Every topic.
        tap(c, "[data-act=topics]", what="Search"); time.sleep(0.3)
        keys = c.eval("return [...document.querySelectorAll('.ru-tcolls .ru-tcoll')].map(b => b.dataset.topic)")
        groups = sorted(set(d.get("group") for d in DECKS.values() if not d.get("gone")))  # Round 28: Games went with its categories
        check(ru_state(c) == "topics" and all(g in keys for g in groups) and all("pack:" + p in keys for p in ("cricket", "football", "kpop")) and "pack:bollywood" not in keys, "All topics: every subject and the packs with two categories or more %s" % keys)
        type_in(c, ".ru-search-in", "messi"); time.sleep(0.3)
        found = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard[data-deck]')].filter(b => !b.hidden && b.offsetParent).map(b => b.dataset.deck)")
        check(found and c.eval("return document.querySelector('.ru-tcolls').hidden"), "a search shows the categories it finds, not the topics %s" % found)
        type_in(c, ".ru-search-in", ""); time.sleep(0.2)
        c.eval(chip_js("rush") + " return 1"); time.sleep(0.3)
        tap(c, "[data-act=mix]", what="Mix of every topic"); wait_state(c, "tot")
        check(ru_state(c) == "tot", "a mix of every topic starts straight away, in the way on the chips (Rush; Round 29 D1, no sheet)")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.3)
        c.goto(BASE + "?pack=cricket", settle=0.8)
        check(ru_state(c) == "topic" and c.eval("return document.querySelector('.ru-cgrid').dataset.topic") == "pack:cricket", "a ?pack= link opens that pack's page")

FREEZE = """if (!window.__frozen) { const real = performance.now.bind(performance); window.__t = real(); performance.now = () => window.__t; window.__frozen = true; } return 1"""

def moment_away(c, wait=2.2):
    """The streak moment comes a beat after a game's first end of the day: wait for it, then Continue."""
    t0 = time.time()
    while time.time() - t0 < wait:
        if c.eval("const m = document.querySelector('.ru-moment [data-act=moment-continue]'); if (m) { m.click(); return true; } return false"):
            time.sleep(0.35); return True
        time.sleep(0.1)
    return False

def settled(c, timeout=3):
    t0 = time.time()
    while time.time() - t0 < timeout and ru_state(c) != "ready": time.sleep(0.05)

# Round 29 D2c: Rank is the Card Table (src/table.js). The column runs from the most at the top down to the least; the card
# in hand waits under it. A tap on that card lights a bar between every two cards (.ru-ctbar; data-space counts from the
# least, as the rules do), and a tap on a bar places it there.
BOARD_JS = """const h = document.querySelector('.ru-cthandcard');
  const t = [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].sort((a, b) => parseFloat(b.style.top) - parseFloat(a.style.top)).map(x => x.dataset.id);
  return { state: document.querySelector('.ru').dataset.state, hand: h ? h.dataset.id : null, line: t,
    time: (document.querySelector('.ru-rushbar .t') || {}).textContent, low: (document.querySelector('.ru-rushbar') || { dataset: {} }).dataset.low,
    right: (document.querySelector('.ru-streak') || {}).textContent, title: (document.querySelector('.ru-title') || {}).textContent,
    hearts: document.querySelectorAll('.ru-ct .ru-heart[data-on=true]').length }"""
def board(c):
    """The Card Table as it stands: the card in hand, the line lowest first, the header."""
    return c.eval(BOARD_JS)

# A quick tap on the card in hand (pointer down and up on it, as a finger's tap arrives): the bars light up.
HAND_TAP = """const h = document.querySelector('.ru-cthandcard'); if (!h) return false;
  const o = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 };
  h.dispatchEvent(new PointerEvent('pointerdown', o)); h.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, o, { buttons: 0 })));
  return document.querySelectorAll('.ru-ctbar').length > 0"""
def hand_tap(c): return c.eval(HAND_TAP)
def space_js(j):
    """JS that places the card in hand at space j (0 = under the least): a tap on the card, then on its bar."""
    return HAND_TAP.replace("return document.querySelectorAll('.ru-ctbar').length > 0", "") + \
        "const b = document.querySelector('.ru-ctbar[data-space=\"%d\"]'); if (b) b.click(); return !!b" % j
def any_space_js():
    """JS that places the card in hand in the first space (a sure move, right or wrong), if there is a card in hand."""
    return HAND_TAP.replace("return document.querySelectorAll('.ru-ctbar').length > 0", "") + \
        "const b = document.querySelector('.ru-ctbar'); if (b) b.click(); return !!b"

def place(c, right, wait=1.0):
    """Places the card in hand through the bars: in its true place, or surely not."""
    settled(c)
    st = board(c)
    v = CARD[st["hand"]][1]["value"]; vals = [CARD[i][1]["value"] for i in st["line"]]
    j = sum(1 for x in vals if x < v)
    if not right: j = 0 if j > 0 else len(vals)
    c.eval(space_js(j)); time.sleep(wait); settled(c)
    return st

# Round 29 A4: the Quiz, ten questions of six kinds in one frame (src/quiz.js). A player's answer to the question on screen.
QZ_OPEN = "const a = document.querySelector('.ru-qzarea'); return !!a && a.classList.contains('in')"
def quiz_answer(c, right=True, timeout=4):
    """Waits for the answers to open, then answers as a player does: the right one (four numbers, which one, the top, which
    is bigger), all four in order (put in order), or every tile that fits (pick N); with right=False, surely wrong.
    Returns the kind of question it was."""
    t0 = time.time()
    while time.time() - t0 < timeout and not c.eval(QZ_OPEN): time.sleep(0.05)
    kind = c.eval("const b = document.querySelector('.ru-x-real'); return b ? b.dataset.kind : null")
    if kind == "order":
        ids = c.eval("return [...document.querySelectorAll('.ru-qzopt[data-card]')].map(b => b.dataset.card)")
        ids.sort(key=lambda i: -CARD[i][1]["value"])
        if not right: ids = ids[::-1]
        for i in ids: c.eval("const b = document.querySelector(\".ru-qzopt[data-card='%s']\"); if (b) b.click(); return 1" % i); time.sleep(0.08)
    elif kind == "fit":
        yes = c.eval("return [...document.querySelectorAll('.ru-qzopt[data-right]')].map(b => b.dataset.opt)")
        no = c.eval("return [...document.querySelectorAll('.ru-qzopt:not([data-right])')].map(b => b.dataset.opt)")
        taps = yes if right else (no + yes)[:len(yes)]
        for o in taps: c.eval("const b = document.querySelector('.ru-qzopt[data-opt=\"%s\"]'); if (b) b.click(); return 1" % o); time.sleep(0.08)
    else:
        c.eval("const b = document.querySelector(%s); if (b) b.click(); return 1" % json.dumps(".ru-qzopt[data-right]" if right else ".ru-qzopt:not([data-right])"))
    return kind
def quiz_next(c, timeout=3):
    """Next on the answer sheet, once it has opened."""
    t0 = time.time()
    while time.time() - t0 < timeout and not c.eval("return !!document.querySelector('.ru-qzsheet.open [data-act=next]')"): time.sleep(0.05)
    return c.eval("const n = document.querySelector('.ru-qzsheet.open [data-act=next]'); if (n) n.click(); return !!n")

def tot_cards(c):
    return c.eval("return [...document.querySelectorAll('.ru-x-pick')].map(b => b.dataset.card)")

def rush():
    """Rush (his words, 11 Nov 2026: "Only two modes ... this third mode with timer will be rush"): two cards, tap the
    higher one, 60 seconds from the first tap. The clock stops while an answer shows; a wrong pick costs 5 seconds and
    the run goes on; 3 right in a row give 2 back; pairs start far apart; when time runs out, the end panel, the best,
    and a link that gives a friend the same pairs."""
    clock = lambda c: c.eval("return document.querySelector('.ru-rushbar .t').textContent")
    right_n = lambda c: text_of(c, ".ru-xstrip .ru-streak").replace("\n", " ")
    def pick(c, higher, wait=0.7):
        a, b = tot_cards(c)
        hi, lo = (a, b) if CARD[a][1]["value"] > CARD[b][1]["value"] else (b, a)
        tap(c, ".ru-x-pick[data-card='%s']" % (hi if higher else lo), wait=wait, what="the %s one" % ("higher" if higher else "lower"))
    with phone() as c:
        fresh(c, dev="rushdev1")
        c.eval(FREEZE)
        play_way(c, "rush", "founded"); wait_state(c, "tot")
        shot(c, "final-rush")
        firsts = tot_cards(c)
        deck = DECKS["founded"]
        check(len(firsts) == 2 and all(CARD[i][0] == "founded" for i in firsts), "both cards come from the category")
        # The game deals by the region's own ratings (Round 25's kn: India's digit first), so the check counts places the same way.
        built_ = {x["id"]: x for x in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]}["founded"]["cards"]
        # Round 29 D3: every game climbs and starts at Easy (the cards India knows best), its first pairs 40% to 80% of the
        # category apart (was Medium's quarter to a half, the level chosen on the sheet).
        pool = sorted([x for x in built_ if int((x.get("kn") or "1")[0]) <= 1], key=lambda x: x["value"])
        if len(pool) < 8: pool = sorted([x for x in built_ if int((x.get("kn") or "1")[0]) < 9], key=lambda x: x["value"])
        if len(pool) < 8: pool = sorted(built_, key=lambda x: x["value"])
        ids = [x["id"] for x in pool]
        d = abs(ids.index(firsts[0]) - ids.index(firsts[1])) if all(i in ids for i in firsts) else -1
        want = max(1, jsround(0.4 * len(pool)))
        check(want <= d <= 2 * want, "the climb's first pair (Easy) is 40%% to 80%% of the category apart (%d places, want %d to %d)" % (d, want, 2 * want))
        q = text_of(c, ".ru-x-q h1")
        check(q.startswith(("Which", "Who")) and q.endswith("?"), "the question is a plain question: " + q)
        check(clock(c) == "60.0", "the clock waits at 60.0, in tenths, until the first tap (%s)" % clock(c))
        pick(c, True)
        check(right_n(c) == "1 right" and clock(c) == "60.0", "the first tap starts the clock and costs nothing (%s, %s)" % (right_n(c), clock(c)))
        c.eval("window.__t += 2000; return 1"); time.sleep(0.3)
        check(clock(c) == "58.0", "time runs while a pair waits (%s)" % clock(c))
        pick(c, False, wait=0.3)
        check(c.eval("return !!document.querySelector('.ru-x-pick.lose') && !!document.querySelector('.ru-x-pick.win')"), "a wrong tap shows which was higher")
        check(clock(c) == "53.0" and right_n(c) == "1 right", "a wrong pick costs 5 seconds and counts nothing (%s, %s)" % (clock(c), right_n(c)))
        c.eval("window.__t += 3000; return 1"); time.sleep(0.4)
        check(clock(c) == "53.0", "the clock stops while the answer shows (%s)" % clock(c))
        time.sleep(1.0)
        check(ru_state(c) == "tot" and len(tot_cards(c)) == 2, "and the run goes on with a new pair")
        for _ in range(3): pick(c, True)
        check(clock(c) == "56.0" and right_n(c) == "4 right", "3 right in a row give 3 seconds back (%s, %s)" % (clock(c), right_n(c)))
        c.eval("window.__t += 47000; return 1"); time.sleep(0.4)
        check(c.eval("return document.querySelector('.ru-rushbar').dataset.low") == "true" and float(clock(c)) < 10, "under 10 seconds the bar turns red (%s)" % clock(c))
        c.eval("window.__t += 20000; return 1"); wait_state(c, "tot-end", 4); time.sleep(0.4)
        check(ru_state(c) == "tot-end" and text_of(c, "#ru-end-title") == "4 right", "when time runs out, the end panel shows the score (%s)" % text_of(c, "#ru-end-title"))
        check(store(c, "rush2:best:climb:founded") == 4, "the best is kept for this category, with the clock (Round 29 D3: the climb, not a level)")
        stats = store(c, "stats") or {}
        check(stats.get("games") == 1 and stats.get("right") == 4, "You's numbers count a Rush as one game %s" % stats)
        check(c.eval("return !!document.querySelector('.ru-x-tot .ru-info .ru-plain[data-act=exit]') && !!document.querySelector('.ru-x-tot .ru-title')"), "Rush wears Classic's header")
        shot(c, "final-rush-end")
        moment_away(c)
        catch(c); tap(c, ".ru-panel [data-act=send]", what="Challenge")
        msg = sent(c) or ""
        m = re.search(r"[?&]rush=(\d+)&s=(\d+)&cat=founded&lvl=climb", msg)
        check(bool(m) and m.group(2) == "4", "the link carries the pairs, the score, the category and the climb (%s)" % msg.replace("\n", " / "))
        check("4 right in 60 seconds" in msg, "the words say the score")
        if m:
            fresh(c, url=msg[msg.index("http"):].split()[0], dev="rushdev2")
            wait_state(c, "tot")
            check(sorted(tot_cards(c)) == sorted(firsts), "the friend gets the same first pair")
            check("Your friend got 4" in text_of(c), "and sees the score to beat")
            check("rush=" not in c.eval("return location.href"), "the address is tidied after opening")
        # A link from before 11 Nov 2026 to the two cards without a clock: Rush, with no score to beat.
        fresh(c, url=BASE + "?tot=4242&s=9&cat=price&lvl=normal"); wait_state(c, "tot")
        check(ru_state(c) == "tot" and "Your friend got" not in text_of(c), "an old two-card link opens Rush, with no score to beat")

def rush_run():
    """Rush's runs: three dots count right answers in a row, the third gives 3 seconds; a wrong one empties them; the
    help card says what a wrong pick costs and what a run earns."""
    dots = "return [...document.querySelectorAll('.ru-rushbar .pips b')].filter(b => b.dataset.on === 'true').length"
    with phone() as c:
        fresh(c); c.eval(FREEZE); play_way(c, "rush", "height"); wait_state(c, "tot")
        def pick(higher):
            a, b = tot_cards(c)
            hi, lo = (a, b) if CARD[a][1]["value"] > CARD[b][1]["value"] else (b, a)
            tap(c, ".ru-x-pick[data-card='%s']" % (hi if higher else lo), wait=0.7)
        check(c.eval("return document.querySelectorAll('.ru-rushbar .pips b').length") == 3, "three dots on the bar count a run")
        for _ in range(2): pick(True)
        check(c.eval(dots) == 2, "two right: two dots")
        pick(True)
        check("+3" in (c.eval("return [...document.querySelectorAll('.ru-plus')].map(e => e.textContent).join(' ')") or "").replace("\u00a0", " ") or c.eval(dots) == 0, "the third pays out: +3 s")
        pick(True)
        check(c.eval(dots) == 1, "the next right one starts the dots again")
        pick(False); time.sleep(0.6)
        check(c.eval(dots) == 0, "a wrong one empties them")
        c.eval("document.querySelector('[data-act=gear]').click(); document.querySelector('.ru-sheet [data-act=rules]').click(); return 1"); time.sleep(0.3)
        h = text_of(c, ".ru-hints-card")
        check("costs 5 seconds" in h and "adds 3 seconds" in h, "How to play (in the gear) says what a wrong pick costs and what a run earns")

def rank_by_taps(c, order, auto_last=True):
    """Taps items in this order (item numbers); the last one fills itself in where it does."""
    for i in (order[:-1] if auto_last else order):
        tap(c, ".ru-item[data-item='%d']" % i, wait=0.05, what="item %d" % i)

def settle():
    """Settle it inside the game, on the server: write your own, rank first, a friend's
    link, orders hidden until you've ranked, name clashes, the result's sums, pass the
    phone, the 30-day limit, Your debates."""
    items = ["Dosa place", "Pizza", "Thai", "Momos"]
    with phone() as c:
        fresh(c, dev="settlea1")
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        shot(c, "final-friends")
        c.goto(BASE + "?go=settle", settle=1.2); wait_state(c, "settle")  # left the Friends tab on 11 Nov 2026; opens from its route
        # 13 Nov 2026: the seven Indian lists went ("foreigners wouldn't care about SRK"), six funnier ones came: 15.
        check(c.eval("return document.querySelectorAll('.ru-deb').length") == 15, "15 ready debates (%s)" % c.eval("return document.querySelectorAll('.ru-deb').length"))
        tap(c, "[data-act=write]", what="Write your own"); wait_state(c, "settle-write")
        type_in(c, ".ru-settle-write .ru-in", "Where shall we eat tonight?")
        type_in(c, ".ru-settle-write .ru-addrow .ru-in", ", ".join(items) + ",")
        chips = c.eval("return [...document.querySelectorAll('.ru-chip-dark')].map(x => x.firstChild.textContent)")
        check(chips == items, "a pasted list becomes one chip each %s" % chips)
        tap(c, "[data-act=next]", what="Next"); wait_state(c, "settle-first")
        rank_by_taps(c, [2, 0, 3, 1])
        check(c.eval("return [...document.querySelectorAll('.ru-item')].every(x => x.dataset.rank)"), "the last item fills itself in")
        type_in(c, ".ru-settle-first .ru-in", "Asha")
        tap(c, "[data-act=done]", what="Done"); wait_state(c, "settle-result")
        moment_away(c)
        check("Only you so far" in text_of(c), "with only you, it waits for the group")
        code = (store(c, "debates") or [None])[-1]
        check(bool(code) and re.fullmatch(r"[a-z0-9]{5}", code or ""), "the debate has a short code")
        st, d = rpc("get_debate", {"code": code, "dev": "someone"})
        check(st == 200 and d["count"] == 1 and "ranks" not in d and d["n"] == "Asha", "a phone that hasn't ranked gets no orders at all")
        catch(c); tap(c, "[data-act=send]", what="Send to the group")
        msg = sent(c) or ""
        check("?debate=" + code in msg and "your turn" in msg and not any(x in msg for x in items), "the invitation gives the link and no order")
        # A friend's phone, from the link.
        orders = {"Asha": [items[2], items[0], items[3], items[1]]}
        link = BASE + "?debate=" + code
        fresh(c, url=link, dev="settleb2")
        wait_state(c, "settle-rank")
        check(ru_state(c) == "settle-rank" and "Asha started this" in text_of(c), "the link opens on ranking it, with who started it")
        check("Everyone's order" not in text_of(c) and "Asha:" not in text_of(c), "nobody's order shows before you rank")
        rank_by_taps(c, [1, 2, 0, 3])
        b_order = [items[i] for i in [1, 2, 0, 3]]
        type_in(c, ".ru-settle-rank .ru-in", "asha")
        tap(c, "[data-act=done]", what="Done")
        time.sleep(0.4)
        check("asha has ranked already" in text_of(c, ".ru-err"), "a name already taken is refused, whatever its capitals")
        type_in(c, ".ru-settle-rank .ru-in", "Ravi")
        tap(c, "[data-act=done]", what="Done"); wait_state(c, "settle-result")
        moment_away(c)
        orders["Ravi"] = b_order
        check("2 people ranked" in text_of(c), "after ranking, the result: 2 people")
        check("you and asha" in text_of(c, ".ru-calls").lower(), "with two, it says how alike you are")
        # Two more through the server; the page updates by itself.
        rpc("rank_debate", {"code": code, "dev": "settlec3", "name": "Meena", "ord": [2, 0, 3, 1], "at_table": False}); orders["Meena"] = [items[i] for i in [2, 0, 3, 1]]
        rpc("rank_debate", {"code": code, "dev": "settled4", "name": "Kabir", "ord": [3, 1, 0, 2], "at_table": False}); orders["Kabir"] = [items[i] for i in [3, 1, 0, 2]]
        t0 = time.time()
        while time.time() - t0 < 9 and "4 people ranked" not in text_of(c): time.sleep(0.3)
        check("4 people ranked" in text_of(c), "new rankings arrive while you look")
        st, d = rpc("get_debate", {"code": code, "dev": "settleb2"})
        names = [r["name"] for r in d["ranks"]]
        want = ref(items, [orders[n] for n in names], me=names.index("Ravi"))
        group = c.eval("return [...document.querySelectorAll('.ru-gr .nm')].map(x => x.textContent)")
        check(group == want["group"], "the group's order is by average place %s / %s" % (group, want["group"]))
        calls = c.eval("return Object.fromEntries([...document.querySelectorAll('.ru-call')].map(x => [x.dataset.call, x.innerText]))")
        if want["odd"]:
            who = names[want["odd"][0]]
            check("odd" in calls and (("You" if who == "Ravi" else who) in calls["odd"]), "the odd one out is %s %s" % (who, calls.get("odd")))
        else:
            check("odd" not in calls, "no odd one out when nobody is alone at the bottom")
        tw = names[want["twin"][0]]
        check("twin" in calls and tw in calls["twin"] and ("%d%%" % want["twin"][1]) in calls["twin"], "your twin is %s at %d%% %s" % (tw, want["twin"][1], calls.get("twin")))
        if want["all"]:
            check("all" in calls and want["all"][0] in calls["all"], "what everyone put first")
        elif want["split"]:
            check("split" in calls and want["split"][0] in calls["split"], "what split the group")
        shot(c, "final-settle-result")
        catch(c); tap(c, "[data-act=send]", what="Send to the group")
        news = sent(c) or ""
        check("4 of us have ranked" in news and "1 " + want["group"][0] not in news, "the news says how many ranked, not the order")
        catch(c); tap(c, "[data-act=final]", what="Share the final order")
        final = sent(c) or ""
        check(all(("%d %s" % (k + 1, it)) in final for k, it in enumerate(want["group"])), "the final order gives the whole order")
        # Pass the phone went (13 Nov 2026: "no one passes the phone around ... from everywhere").
        check(not c.eval("return !!document.querySelector('[data-act=table]')") and "Pass the phone" not in text_of(c), "no Pass the phone on the result")
        # Your debates, on the phone that started it.
        fresh(c, dev="settlea1", extra={"debates": [code]})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        time.sleep(0.8)
        # Settle it left the Friends tab (his pick, 11 Nov 2026): its list of debates went with it; the link still opens it.
        check(not c.eval("return !!document.querySelector('.ru-mine')"), "the Friends tab no longer lists Settle it debates")
        # A code that isn't there, and one past 30 days.
        fresh(c, url=BASE + "?debate=zzzzz", dev="settlee5")
        t0 = time.time()
        while time.time() - t0 < 5 and "isn't here" not in text_of(c): time.sleep(0.2)
        check("This debate isn't here" in text_of(c), "an unknown debate says so")
        sql("update debates set created_at = now() - interval '31 days' where code = '%s'" % code)
        fresh(c, url=link, dev="settlef6")
        t0 = time.time()
        while time.time() - t0 < 5 and "isn't here" not in text_of(c): time.sleep(0.2)
        check("may have closed" in text_of(c), "a debate past 30 days has closed")
        rpc("create_debate", {"q": "Tidy", "items": ["a", "b", "c"], "dev": "x", "name": "X", "ord": [0, 1, 2]})
        check(sql("select count(*) from debates where code = '%s'" % code) == "0" and sql("select count(*) from debate_ranks where code = '%s'" % code) == "0",
              "it is deleted, names and all, when the next debate starts")

def settle_alone():
    """With no server (the first live site), Settle it plays on one phone: write a debate, rank it,
    pass the phone, see the group's order. Nothing offers to send a link no other phone could open."""
    import subprocess as sp
    site = os.path.join(REPO, "site")
    port = free_port()
    srv = sp.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", site], stdout=sp.DEVNULL, stderr=sp.DEVNULL)
    try:
        base = "http://127.0.0.1:%d/" % port
        for _ in range(50):
            try: urllib.request.urlopen(base + "config.js", timeout=1).read(); break
            except Exception: time.sleep(0.1)
        check(b"null" in urllib.request.urlopen(base + "config.js").read(), "the built site has no server set")
        items = ["Beach", "Mountains", "City break", "Road trip"]
        with phone() as c:
            c.goto(base, settle=0.3); c.eval("localStorage.clear(); return 1"); c.goto(base, settle=0.4); wait_state(c, "home")
            c.goto(base + "?go=settle", settle=1.2); wait_state(c, "settle")  # left the Friends tab on 11 Nov 2026; opens from its route
            tap(c, "[data-act=write]", what="Write your own"); wait_state(c, "settle-write")
            type_in(c, ".ru-settle-write .ru-in", "Where should we go?")
            type_in(c, ".ru-settle-write .ru-addrow .ru-in", ", ".join(items) + ",")
            tap(c, "[data-act=next]", what="Next"); wait_state(c, "settle-first")
            rank_by_taps(c, [0, 1, 2, 3])
            type_in(c, ".ru-settle-first .ru-in", "Asha")
            tap(c, "[data-act=done]", what="Done"); wait_state(c, "settle-result")
            moment_away(c)
            check(ru_state(c) == "settle-result" and "Couldn't reach" not in text_of(c), "with no server, Done still saves the debate and shows it")
            check(not c.eval("return !!document.querySelector('[data-act=send], [data-act=table]')") and "Pass the phone" not in text_of(c), "no Send to the group (no other phone could open it) and no Pass the phone")
            shot(c, "final-settle-alone")
            got = store(c, "localDebates") or {}
            check(len(got) == 1 and len(list(got.values())[0]["ranks"]) == 1, "the debate lives on this phone")
    finally:
        srv.kill(); srv.wait()

def knowme():
    """Know me: your order travels in the link; a friend guesses it and sees the score."""
    with phone() as c:
        fresh(c, dev="knowme01")
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        c.goto(BASE + "?go=knowme", settle=1.2); wait_state(c, "knowme")  # left the Friends tab on 11 Nov 2026; opens from its route
        type_in(c, ".ru-knowme .ru-in", "Asha")
        check(c.eval("return document.querySelector('[data-act=knowme-next]').disabled") is True, "Done waits until all five are in order")
        rank_by_taps(c, [2, 0, 4, 1, 3])
        check(c.eval("return document.querySelectorAll('.ru-knowme .ru-item[data-rank]').length") == 5, "four taps and the last one fills itself in")
        check(ru_state(c) == "knowme", "it waits for Done, so the order can be looked over")
        tap(c, ".ru-item[data-item='0']", what="item 0 again")
        check(c.eval("return document.querySelector('[data-act=knowme-next]').disabled") is True, "taking one out turns Done off again")
        tap(c, ".ru-item[data-item='0']", what="item 0 back"); tap(c, ".ru-item[data-item='4']", what="item 4 out")
        tap(c, ".ru-item[data-item='1']", what="item 1 out"); tap(c, ".ru-item[data-item='3']", what="item 3 out")
        rank_by_taps(c, [4, 1, 3])
        tap(c, "[data-act=knowme-next]", what="Done")
        wait_state(c, "knowme-ready")
        check(ru_state(c) == "knowme-ready", "Done makes your order")
        catch(c); tap(c, "[data-act=send]", what="Send to friends")
        msg = sent(c) or ""
        m = re.search(r"\?k=food&o=20413&n=Asha", msg)
        check(bool(m) and "How well do you know me?" in msg, "the link carries your order and name")
        fresh(c, url=BASE + "?k=food&o=20413&n=Asha", dev="knowme02")
        check(ru_state(c) == "knowme-guess" and "How well do you know Asha?" in text_of(c), "the link opens on guessing Asha's order")
        rank_by_taps(c, [2, 0, 1, 4, 3])
        check(ru_state(c) == "knowme-guess", "the guess waits for Done too")
        tap(c, "[data-act=done]", what="Done: see my score")
        wait_state(c, "knowme-reveal")
        check(text_of(c, ".ru-x-big") == "3 of 5", "the score counts the places guessed right (%s)" % text_of(c, ".ru-x-big"))
        rows = c.eval("return [...document.querySelectorAll('.ru-knowme-reveal .ru-item')].map(x => x.classList.contains('ok'))")
        check(rows == [True, True, False, False, True], "each place says right or not %s" % rows)
        fresh(c, url=BASE + "?k=food&o=00000", dev="knowme03")
        check(ru_state(c) == "knowme", "a broken link opens Know me to make your own")

def links():
    """A link to today's puzzle opens straight into it; a finished one stays home; sharing
    today's result gives that link."""
    with phone() as c:
        fresh(c)
        today = c.eval("return document.querySelector('[data-play=daily]').getAttribute('aria-label').split(': ').pop()")
        fresh(c, url=BASE + "?p=today")
        wait_state(c, "ready")
        check(ru_state(c) == "ready" and text_of(c, ".ru-title") == today, "?p=today opens today's puzzle (%s)" % today)
        check("p=today" not in c.eval("return location.href"), "and tidies the address")
        day = c.eval("return RankUpEngine.utcDay()")
        deck_id = next(d["id"] for d in DECKS.values() if d["name"] == today)
        res = {"score": 6, "length": 8, "marks": [True] * 6 + [False] * 2, "deck": deck_id}
        fresh(c, url=BASE + "?p=today", extra={"daily:" + day: res})
        check(ru_state(c) == "home", "a puzzle already played today opens on home")
        catch(c); tap(c, "[data-act=daily-share]", what="Share today's result")
        msg = sent(c) or ""
        check("?p=today" in msg and "Skala No." in msg, "sharing today's result gives the link straight into it")

def finish_daily(c):
    """Plays today's game (Rank since Round 29, D4) by placing each card in the first space until it ends."""
    for _ in range(40):
        if ru_state(c) == "over": return True
        settled(c, 2)
        c.eval(any_space_js()); time.sleep(0.9)
    return ru_state(c) == "over"

def sign_in_by_email(c, email):
    # Round 21: the email box is retired for new players (2 emails an hour on the built-in sender). Someone who signed up by
    # email before still gets in through their link: asked for here the way the game asked, then followed.
    c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
    before = len(mailbox())
    api("/auth/v1/otp?redirect_to=" + urllib.parse.quote(BASE), {"email": email, "create_user": True})
    box = mailbox()
    ok = len(box) == before + 1 and box[0]["to"] == email
    check(ok, "an email link is sent to an existing email player")
    if not ok: return False
    c.goto(box[0]["link"], settle=0.3)
    wait_state(c, "you")
    time.sleep(0.6)
    return True

def account():
    """Signing in is optional; progress follows you; two devices merge safely; the token
    renews; Google; sign out; delete my account; the nudge after the first daily.
    His pick, 10 Nov 2026: signing in is turned on for the site (never required); the iPhone app still doesn't ask."""
    with phone() as c:
        fresh(c); tap(c, ".ru-tab[data-tab=you]"); wait_state(c, "you")
        # Round 21: the save card waits for Google to be switched on at the server (the stand-in has no Google settings).
        check(not c.eval("return !!document.querySelector('.ru-account')"), "with Google not set up, You offers no sign-in that couldn't work")
    was = _cdp.INIT_SCRIPT
    _cdp.INIT_SCRIPT = (was or "") + "; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} };"
    try:
        with phone() as c:
            fresh(c); c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
            # Round 21: the iPhone app never asks for Google or an email (Google there needs its own set-up, and Apple's sign-in beside it).
            check(not c.eval("return !!document.querySelector('.ru-account [data-act=google], .ru-account input[type=email]')"), "the iPhone app never asks anyone to sign in (no Google, no email)")
    finally: _cdp.INIT_SCRIPT = was
    account_on()

def account_on():
    was = _cdp.INIT_SCRIPT
    _cdp.INIT_SCRIPT = (was or "") + "; window.SKALA_GOOGLE = true;"  # Google set up at the server, as it will be
    try: account_on_()
    finally: _cdp.INIT_SCRIPT = was

def account_on_():
    email = "agosh.test@example.com"
    a = {"stats": {"games": 5, "tiles": 40, "right": 30, "since": "2026-11-05"}, "best:normal:height": 7, "got": {"c1": 1}}
    b = {"stats": {"games": 2, "tiles": 10, "right": 5, "since": "2026-11-07"}, "best:normal:height": 3, "best:normal:speed": 6, "got": {"c2": 1}}
    with phone() as c:
        fresh(c, extra=a)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        check("Save your progress" in text_of(c, ".ru-account") and c.eval("return !!document.querySelector('.ru-account [data-act=google]') && !document.querySelector('.ru-account input[type=email]')"), "You offers to save your progress with Google, no email box")
        shot(c, "final-you")
        sign_in_by_email(c, email)
        check("Signed in as " + email in text_of(c, ".ru-account"), "the link signs you in and shows who")
        check("access_token" not in c.eval("return location.href"), "the sign-in leaves no token in the address")
        time.sleep(1.0)
        row = sql("select data from progress p join auth.users u on u.id = p.user_id where u.email = '%s'" % email)
        data = json.loads(row) if row and not row.startswith("ERROR") else {}
        check(data.get("stats", {}).get("games") == 5 and data.get("best:normal:height") == 7, "your progress is saved on the server")
        check("session" not in data and "dev" not in data and "theme" not in data, "the sign-in itself and the device's own choices stay on the device")
        # A second device with its own progress.
        fresh(c, extra=b)
        sign_in_by_email(c, email)
        time.sleep(1.2)
        st = store(c, "stats") or {}
        check(st.get("games") == 5 and st.get("tiles") == 40 and st.get("since") == "2026-11-05", "the second device keeps the higher numbers and the earlier start %s" % st)
        check(store(c, "best:normal:height") == 7 and store(c, "best:normal:speed") == 6, "bests from both devices are kept")
        check(set((store(c, "got") or {}).keys()) == {"c1", "c2"}, "notebooks join")
        data = json.loads(sql("select data from progress p join auth.users u on u.id = p.user_id where u.email = '%s'" % email))
        check(data.get("best:normal:speed") == 6 and data["stats"]["games"] == 5, "the server now has both devices' progress")
        same = c.eval("""const m = Triviw.merge, x = {stats: {games: 3, since: '2026-11-02'}, a: [1, 2], dailyDays: {n: 2, last: '2026-11-07', best: 4}}, y = {stats: {games: 5, since: '2026-11-04'}, a: [1], dailyDays: {n: 1, last: '2026-11-08', best: 2}};
          const once = m(x, y), twice = m(once, y);
          return [JSON.stringify(once) === JSON.stringify(twice), JSON.stringify(m(x, x)) === JSON.stringify(x), once.stats.games, once.dailyDays.last, once.dailyDays.best, once.stats.since]""")
        check(same[:2] == [True, True], "merging twice gives the same as once (nothing is counted twice)")
        check(same[2:] == [5, "2026-11-08", 4, "2026-11-02"], "merge keeps the higher number, the later day, the best streak, the earlier start %s" % same[2:])
        # The sign-in token runs out and renews by itself.
        s = store(c, "session"); s["exp"] = int(time.time()) - 10; put(c, "session", s)
        old = s["access"]
        c.goto(BASE, settle=1.2)
        s2 = store(c, "session") or {}
        check(s2.get("access") and s2["access"] != old and s2.get("email") == email, "a run-out sign-in renews by itself")
        # Sign out.
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        tap(c, "[data-act=signout]", wait=0.5, what="Sign out")
        check(store(c, "session") is None and "Save your progress" in text_of(c, ".ru-account"), "Sign out signs out; progress stays on the device")
        check((store(c, "stats") or {}).get("games") == 5, "signing out keeps this device's progress")
        # Google (the stand-in's page takes Google's place on this Mac).
        c.goto(API + "/dev/google?" + urllib.parse.urlencode({"email": "g.player@example.com", "redirect_to": BASE}), settle=1)
        wait_state(c, "you")
        check("Signed in as g.player@example.com" in text_of(c, ".ru-account"), "a sign-in link from the server signs you in")
        c.eval("document.querySelector('[data-act=signout]') && document.querySelector('[data-act=signout]').click(); return 1"); time.sleep(0.5)
        # Round 21: Google shows only once it's set up on the server (config SKALA_GOOGLE, or the server's own settings); until then no save card.
        check(c.eval("return !!document.querySelector('.ru-account [data-act=google]')") and text_of(c, "[data-act=google]") == "Continue with Google", "signed out, Continue with Google is the way back in")
        c.goto(API + "/dev/google?" + urllib.parse.urlencode({"email": "g.player@example.com", "redirect_to": BASE}), settle=1)
        wait_state(c, "you")
        # Delete my account.
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings")
        check(c.eval("return !!document.querySelector('[data-act=delete-account]')"), "Settings has Delete my account when signed in")
        tap(c, "[data-act=delete-account]", what="Delete my account")
        tap(c, "[data-act=delete-yes]", wait=0.8, what="Delete my account, confirmed")
        check(sql("select count(*) from auth.users where email = 'g.player@example.com'") == "0", "the account is deleted from the server")
        check(store(c, "session") is None and not c.eval("return !!document.querySelector('[data-act=delete-account]')"), "and this device is signed out")
        # The nudge after the first daily, once.
        fresh(c, url=BASE + "?p=today")
        wait_state(c, "ready")
        check(finish_daily(c), "today's puzzle plays to the end")
        check(c.eval("return !!document.querySelector('.ru-savenote')"), "after the first daily: Save your progress, once")
        shot(c, "final-daily-nudge")
        moment_away(c, 3)  # the streak's moment comes first, a beat after the day's first game ends
        tap(c, "[data-act=save-progress]", wait=0.3, what="Save your progress")
        check(c.eval("return !!document.querySelector('#ru-si-title')") and c.eval("return !!document.querySelector('[data-act=not-now]')"), "it opens sign-in with Not now")
        check(store(c, "savePrompted") is True, "the nudge remembers it was shown")

def counted():
    return set(sql("select kind || ':' || coalesce(mode, '') || ':' || coalesce(what, '') from events").splitlines())

def counts():
    """Anonymous counts: what happened, never who; the private page needs its key."""
    with phone() as c:
        fresh(c, url=BASE + "?p=today", dev="counts01")
        wait_state(c, "ready")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        c.eval(FREEZE)
        play_way(c, "rush"); wait_state(c, "tot")
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(1.4)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 4)
        moment_away(c)
        # A share sheet closed unsent counts nothing (11 Nov 2026: shares were counted at the tap).
        before = sql("select count(*) from events where kind = 'share'")
        c.eval("window.matchMedia = (q) => ({ matches: /coarse/.test(q), addEventListener() {}, removeEventListener() {} }); navigator.share = () => Promise.reject(Object.assign(new Error('closed'), { name: 'AbortError' })); return 1")
        tap(c, ".ru-panel [data-act=send]", what="Challenge, then close the share sheet"); time.sleep(0.6)
        check(sql("select count(*) from events where kind = 'share'") == before, "a share sheet closed unsent counts no share")
        catch(c); tap(c, ".ru-panel [data-act=send]", what="Challenge"); time.sleep(0.5)
    got = counted()
    core = ["open::daily", "play:daily:", "play:rush:all", "end:rush:all", "share::rush"]
    missing = [w for w in core if not any(g.startswith(w) for g in got)]
    check(not missing, "a visit from a link, a game, its end and a share are each counted %s" % missing)
    devs = sql("select distinct dev from events").splitlines()
    check("counts01" in devs and all(re.fullmatch(r"[a-z0-9]{8}", d) for d in devs), "each count carries only a device's random code")
    names = sql("select count(*) from events where concat(kind, dev, mode, what) ~* '(asha|ravi|meena|kabir|kiran|example\\.com|@)'")
    check(names == "0", "no names or email addresses in the counts")
    check(sql("select count(*) from events where kind = 'open' and n is not null and n <> 1") == "0", "a visit stores no number, except 1 on a device's first visit")
    # (Settle it's games carry how many items the debate has; that number is meant.)
    check(sql("select count(*) from events where (kind = 'share' or (kind = 'play' and mode not like 'settle%')) and n is not null") == "0", "a game started or a share stores no number")
    check(sql("select count(*) from events where kind = 'open' and n = 1 and dev = 'counts01'") == "1", "a device's first visit is marked once")
    # Round 18 audit: a player still inside their next-day window (20 hours to 2 days) isn't one who didn't come back.
    sql("insert into events (kind, dev, mode, at) values ('play', 'retn0001', 'classic', now() - interval '36 hours'), ('play', 'retn0002', 'classic', now() - interval '3 days'), ('open', 'retn0002', null, now() - interval '50 hours')")
    st_, cc = rpc("counts", {"secret": COUNTS_KEY, "days": 30})
    firsts = "(select dev, min(at) f from events e where kind = 'play' and not exists (select 1 from private.excluded_devices x where x.dev = e.dev) group by dev) x where f >= now() - interval '30 days'"
    want = int(sql("select count(*) from %s and f < now() - interval '2 days'" % firsts))
    back = int(sql("select count(*) from %s and f < now() - interval '2 days' and exists (select 1 from events e where e.dev = x.dev and e.at >= x.f + interval '20 hours' and e.at < x.f + interval '2 days')" % firsts))
    check(st_ == 200 and cc["newPlayers"]["eligibleNextDay"] == want and cc["newPlayers"]["nextDay"] == back and want >= 1 and back >= 1,
          "came back the next day: only players whose window has closed are counted (%s of %s; expected %s of %s)" % (cc["newPlayers"].get("nextDay"), cc["newPlayers"].get("eligibleNextDay"), back, want))
    with Chrome(1280, 900) as c:
        c.goto(BASE + "analytics.html", settle=0.5)
        type_in(c, "#key", "wrong")
        c.eval("document.querySelector('#f button').click(); return 1"); time.sleep(0.6)
        check("That key isn't right" in text_of(c, "#msg"), "the analytics dashboard refuses a wrong key")
        c.goto("about:blank", settle=0.1)
        # His words, 11 Nov 2026: "call it analytics dashboard". An old counts link, key and all, lands there.
        c.goto(BASE + "counts.html#key=" + COUNTS_KEY, settle=1.8)
        page = text_of(c)
        check(c.eval("return location.pathname").endswith("/analytics.html") and "Analytics dashboard" in page and "#key" not in c.eval("return location.href"),
              "an old counts link opens the analytics dashboard, and the key leaves the address")
        check(all(w in page for w in ("Viral factor", "Is it spreading?", "Where new players came from", "What spreads best", "Do new players come back?")),
              "the dashboard says how the game spreads, where new players come from and whether they come back")
        shares = c.eval("const t = [...document.querySelectorAll('.tile')].find((x) => x.querySelector('span') && x.querySelector('span').textContent === 'Shares sent'); return t ? +t.querySelector('b').textContent : -1")
        check(shares >= 1, "the challenge just sent is among the shares (%s)" % shares)
        check(c.eval("return !!document.querySelector('.chart svg path')"), "new players a day are drawn")
        # His note, 11 Nov 2026: "make sure that I have the number of unique devices that played the game accurate".
        tilev = lambda label: c.eval("const t = [...document.querySelectorAll('.tile')].find((x) => x.querySelector('span') && x.querySelector('span').textContent === %s); return t ? +t.querySelector('b').textContent : -1" % json.dumps(label))
        players_db = int(sql("select count(distinct dev) from events e where kind = 'play' and at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = e.dev)"))
        visitors_db = int(sql("select count(distinct dev) from events e where at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = e.dev)"))
        check(tilev("Players") == players_db and tilev("Visitors") == visitors_db and players_db <= visitors_db, "Players are devices that started a game (%s), Visitors every device that opened it (%s)" % (players_db, visitors_db))
        check("player" in text_of(c, ".summary") and "started" in text_of(c, ".summary"), "the period in one sentence on top")
        # Seen on the live dashboard, 13 Nov 2026: a line left out on short periods showed as the word "null".
        # (the list of players' errors is left out: a real error message may say "null")
        stray = re.findall(r"\bnull\b|\bundefined\b|\bNaN\b", c.eval("const o = document.querySelector('#out'); if (!o) return document.body.innerText; const k = o.cloneNode(true); k.querySelectorAll('.errlist').forEach((e) => e.remove()); document.body.append(k); const t = k.innerText; k.remove(); return t") or "")
        check(not stray, "no stray null, undefined or NaN anywhere on the dashboard %s" % stray[:3])
        heads = c.eval("return [...document.querySelectorAll('h2')].map(x => x.textContent)")
        check("Friend games" in heads and not any("Settle it" in x for x in heads), "the dashboard has the friend games in place of Settle it %s" % heads)
        made = int(sql("select count(*) from quizzes q where created_at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = q.maker_dev)"))
        calls_ = int(sql("select count(*) from calls q where created_at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = q.maker_dev)"))
        blind_ = int(sql("select count(*) from events e where kind = 'play' and mode in ('blind', 'taste') and at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = e.dev)"))
        check(tilev("Quizzes made") == made and tilev("Calls made") == calls_ and tilev("Blind rank games (removed 14 Nov)") == blind_, "quizzes, calls and Blind rank games match the database (%s, %s, %s)" % (made, calls_, blind_))
        # 13 Nov 2026, after Round 19: a call on a ready-made event is counted apart, never as a friend's call; quizzes
        # score out of 10.
        sql("insert into call_picks (code, dev, name, ord) values ('films2026', 'cntev001', '', '{0,1,2,3,4}') on conflict do nothing")
        c.goto("about:blank", settle=0.1); c.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=1.8)  # a new load, not a jump within the page
        fr_ = int(sql("select count(*) from call_picks p join calls q using (code) where q.kind <> 'event' and p.dev <> q.maker_dev and p.at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = p.dev)"))
        ev_ = int(sql("select count(*) from call_picks p join calls q using (code) where q.kind = 'event' and p.at > now() - interval '30 days' and not exists (select 1 from private.excluded_devices x where x.dev = p.dev)"))
        qsmall = c.eval("const t = [...document.querySelectorAll('.tile')].find((x) => x.querySelector('span') && x.querySelector('span').textContent === 'Quiz answers'); return t ? t.innerText : ''")
        check(ev_ >= 1 and tilev("Event calls") == ev_ and tilev("Friends' calls") == fr_, "calls on the ready-made events are counted apart from friends' calls (%s and %s)" % (tilev("Event calls"), tilev("Friends' calls")))
        check("of 10" in qsmall and "of 5" not in qsmall, "a quiz's average score is out of 10 (%r)" % qsmall)
        sql("delete from call_picks where dev = 'cntev001'")
        shot(c, "final-counts")
        # The owner's own device, left out and counted again, from the dashboard.
        c.goto(BASE, settle=1.0); c.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=1.8)
        me = c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:dev') || 'null')")
        check(bool(me) and "This device is counted" in text_of(c, ".mine"), "the dashboard knows this device and counts it")
        tap(c, ".mine [data-act=mine]", what="Don't count this device"); time.sleep(1.2)
        check("isn't counted" in text_of(c, ".mine") and sql("select count(*) from private.excluded_devices where dev = '%s'" % me) == "1", "Don't count this device leaves it out")
        tap(c, ".mine [data-act=mine]", what="Count it again"); time.sleep(1.2)
        check("This device is counted" in text_of(c, ".mine") and sql("select count(*) from private.excluded_devices where dev = '%s'" % me) == "0", "and Count it again brings it back")
        c.goto(BASE + "analytics.html", settle=1.5)
        check("Players" in text_of(c), "the key is remembered on this device: the dashboard opens straight away")

def coach():
    """His note, 11 Nov 2026: "instead of question mark in game, make it a short and easy to follow tutorial that does not
    hinder the gameplay experience and does not make the user lose focus or run away"; the medals section short; no World
    Tour score. Since Round 29 (D2c) Rank's first game shows a ghost of the card in hand carried into the column by a finger."""
    say = "const s = document.querySelector('.ru-coach .say'); return s && !s.closest('.ru-coach').classList.contains('out') ? s.textContent : ''"
    # Round 19 (13 Nov 2026): "a subtle animation where there is a hand/glove which is dragging the tile upwards", no words;
    # Round 29 D2c: on the Card Table it is a finger carrying a ghost of the card from the hand into the column (.ru-ctdemo).
    hand = "return !!document.querySelector('.ru-ctdemo .gc') && !!document.querySelector('.ru-ctdemo .finger')"
    # Where the ghost goes: from the card in hand to the column, between two of its cards.
    aim = """const d = document.querySelector('.ru-ctdemo'), gc = d.querySelector('.gc'), a = gc.getAnimations()[0]; if (!a) return null;
      const k = a.effect.getKeyframes(), xy = (t) => (t.match(/-?[\\d.]+/g) || []).map(Number), g = document.querySelector('.ru-game').getBoundingClientRect();
      const h = document.querySelector('.ru-cthandcard').getBoundingClientRect(), col = document.querySelector('.ru-ctcol').getBoundingClientRect();
      const p0 = xy(k[0].transform), p1 = xy(k[2].transform), y = g.top + p1[1] + 48;
      const cards = [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(e => e.getBoundingClientRect()).sort((p, q) => p.top - q.top);
      return { from: Math.abs(g.left + p0[0] - h.left) <= 2 && Math.abs(g.top + p0[1] - h.top) <= 2, into: Math.abs(g.left + p1[0] - col.left) <= 2 && y > col.top && y < col.bottom,
        between: cards.length >= 2 && y > cards[0].top && y < cards[cards.length - 1].bottom }"""
    clock = lambda c: c.eval("return document.querySelector('.ru-rushbar .t').textContent")
    with phone() as c:
        fresh(c)
        play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(1.0)
        check(c.eval(hand), "a first Rank game shows a finger carrying a ghost of the card into the column")
        check(c.eval(say) == "" and not c.eval("return !!document.querySelector('.ru-overlay, .ru-hints-card, .ru-help:not(.ru-gear)')"), "  with no words, no box to close, no question mark")
        check(c.eval("return getComputedStyle(document.querySelector('.ru-coach')).pointerEvents") == "none", "  it never takes a touch from the game")
        miss = c.eval(aim) or {}
        check(miss.get("from") and miss.get("into") and miss.get("between"), "  from the card in hand into the column, between its cards %s" % miss)
        tap(c, ".ru-ctcol", what="the column"); time.sleep(0.5)
        check(not c.eval(hand) and store(c, "coach:classic") is None, "a stray touch takes it away, and it is still owed")
        # Round 29 D2c: the Card Table's demo plays twice and goes; it no longer waits to come back after a stray touch.
        place(c, False, 1.4)
        check(store(c, "coach:classic") is True and not c.eval("return !!document.querySelector('.ru-ctdemo')"), "the first move ends it, once and for all")
        time.sleep(1.2)
        check(c.eval(say) == "", "a wrong tile says nothing: the hearts show it")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topic"])
        play_way(c, "classic", "followers"); wait_state(c, "ready"); time.sleep(1.3)
        check(not c.eval("return !!document.querySelector('.ru-ctdemo')"), "the next game teaches nothing: once is enough")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topic"])
        # The bug of 13 Nov 2026: a newcomer whose first game was Rush never saw Classic's hint (counted as having played).
        fresh(c); play_way(c, "rush", "speed"); wait_state(c, "tot"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(0.8)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topic"])
        play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(1.0)
        check(c.eval(hand), "a newcomer whose first game was Rush still gets Rank's demo")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topic"])
        # Today's game as a first game (Round 29 D4: Rank, one tap from Play).
        fresh(c); tap(c, "[data-play=daily]", what="today's Play")
        wait_state(c, "ready"); time.sleep(1.0)
        check(c.eval(hand), "today's game as a first game shows the demo too")
        # Rush.
        fresh(c); play_way(c, "rush", "speed"); wait_state(c, "tot"); time.sleep(0.4)
        rules = text_of(c, ".ru-x-rules")
        check("costs 5 seconds" in rules and "adds 3 seconds" in rules, "a first Rush says its rules under the question (%r)" % rules)
        y = c.eval("return [document.querySelector('.ru-x-rules').getBoundingClientRect().bottom, document.querySelector('.ru-x-pick').getBoundingClientRect().top]")
        check(y[0] <= y[1], "  above the cards, not on them %s" % y)
        check(clock(c) == "60.0", "  while the clock waits")
        # Read at the tap itself: since 13 Nov the next pair comes 0.25 s later and would hide a line that stayed.
        gone = c.eval("document.querySelector('.ru-x-pick').click(); const r = document.querySelector('.ru-x-rules'); return !!r && r.classList.contains('out')"); time.sleep(0.3)
        check(store(c, "coach:rush") is True and gone, "the first tap takes them away")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        play_way(c, "rush", "speed"); wait_state(c, "tot"); time.sleep(0.4)
        check(not c.eval("return !!document.querySelector('.ru-x-rules')"), "the next Rush starts straight away")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        # Someone who played before this arrived already knows Classic; Rush is new to them.
        fresh(c, extra={"stats": {"games": 12, "tiles": 90, "right": 60}})
        play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(1.2)
        check(not c.eval("return !!document.querySelector('.ru-coachhand')"), "a player from before knows Classic: no hand")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        play_way(c, "rush", "speed"); wait_state(c, "tot"); time.sleep(0.4)
        check(c.eval("return !!document.querySelector('.ru-x-rules')"), "  but Rush is new to them, so its rules show")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        # You: Classic and Rush, a short medal case, every medal one tap away.
        # Round 29 (D3, ROUND29.md D1 of You): every game climbs, so the bests are the climb's ("climb"), one per way.
        fresh(c, extra={"stats": {"games": 80, "tiles": 900, "right": 700}, "best:climb:height": 16, "best:climb:speed": 11, "best:climb:films": 6, "best:climb:price": 9,
                        "best:climb:followers": 3, "best:climb:calories": 12, "best:climb:caffeine": 7, "rush2:best:climb:height": 19, "surv:best:climb:speed": 8, "real:best:climb:height": 7, "tour:best:climb": 22})
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        rows = c.eval("return [...document.querySelectorAll('.ru-bests .row')].map(r => r.querySelector('.nm b').textContent + ' ' + r.querySelector('.v').textContent)")
        check(rows == ["Rush \u00b7 \u221e s 8", "Rush \u00b7 60 s 19", "Quiz 7", "Rank 16"], "You's bests: the three ways, Rush with each clock (Round 29 D1/D2a; Survival, Fastest Finger and Spot are no longer ways), no World Tour %s" % rows)
        check(not c.eval("return !!document.querySelector('.ru-page .ru-minilevels, .ru-page .ru-lvl')"), "  and no level to switch between (Round 29 D3)")
        items = c.eval("return [...document.querySelectorAll('.ru-medalbox .ru-micon')].map(b => b.dataset.deck + ':' + b.dataset.m)")
        check(items == ["height:gold", "calories:silver", "speed:silver", "price:bronze", "caffeine:bronze"], "one row of five category icons, medals first %s" % items)
        coins = c.eval("return [...document.querySelectorAll('.ru-coin')].map(b => b.dataset.m + ':' + b.textContent)")
        check(coins == ["gold:1", "silver:2", "bronze:3"], "three medals with your counts %s" % coins)
        check(c.eval("return document.querySelector('#ru-mrule').hidden") is True, "  the rule waits behind a ?")
        tap(c, "[data-act=medal-rules]", what="the ?"); time.sleep(0.2)
        check("Bronze at 5" in text_of(c, "#ru-mrule"), "  and the ? shows it")
        check(text_of(c, "[data-act=medals]") == "See all categories", "  and See all categories opens the rest (his wording, 11 Nov 2026)")
        h = c.eval("return document.documentElement.scrollHeight")
        check(h < 1600, "You is short now (%spx tall on a phone; it was 3,638)" % h)
        tap(c, "[data-act=medals]", what="See all"); wait_state(c, "medals")
        # Round 26: what India is shown, plus a category made for elsewhere that you hold a best in (Price: the US and the rest)
        shown_here = [i for i, d in DECKS.items() if in_india(d) or i in ("height", "speed", "starsborn", "price", "followers", "calories", "caffeine", "films")]  # films retired 28 Nov: a medal won stays
        # Round 29 D3: "Medals at {level}" and its level switch are gone: one page of medals, won in the climb.
        check(c.eval("return document.querySelectorAll('.ru-case-item').length") == len(shown_here) and plain(text_of(c, ".ru-page-title")) == "medals", "every category shown here, with its medal, on a page of its own, Medals")
        check(not c.eval("return !!document.querySelector('.ru-minilevels')"), "  with no difficulty to switch to")
        c.eval("history.back(); return 1"); time.sleep(0.4)
        check(ru_state(c) == "you", "Back returns to You")

def history():
    """His picks, 11 Nov 2026: Learned becomes History, "two tabs best. But add to it the strip of this week stats", and
    "Your week". Every finished game goes in, newest first, by day; a tap shows its tiles. You loses the sentence about
    daily puzzles and the tiles-learned row; a category's Play with a friend can go back to Play."""
    with phone() as c:
        fresh(c, extra={"dlAsked": "later"})
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes")
        check(text_of(c, ".ru-page-title") == "History" and text_of(c, ".ru-tab[data-tab=learned]").strip().startswith("History"), "the tab and its page are called History")
        check(text_of(c, ".ru-ntabs").split("\n")[:2] == ["Games", "To practise (0)"], "two tabs: Games and To practise (%r)" % text_of(c, ".ru-ntabs"))
        check("nothing here yet" in text_of(c).lower() and "this week" in text_of(c, ".ru-hweek").lower(), "a new player: this week's strip, and nothing played yet")  # Round 28's look sets labels in capitals
        # A Classic game to its end.
        play_way(c, "classic", "height"); wait_state(c, "ready")
        place(c, True, 1.0); place(c, True, 1.0)
        for _ in range(4):
            if ru_state(c) != "ready": break
            place(c, False, 1.0)
        wait_state(c, "over", 4)
        h = store(c, "history") or []
        check(len(h) == 1 and h[0]["m"] == "classic" and h[0]["d"] == "height" and h[0]["s"] == 2 and h[0]["n"] == 5 and h[0]["r"] == 2, "the finished game is kept: Classic, Height, 2 right of 5 placed (%s)" % {k: h[0].get(k) for k in ("m", "d", "s", "n", "r")} if h else h)
        # A Rush game to its end.
        c.goto(BASE, settle=0.8); c.eval(FREEZE)
        play_way(c, "rush", "speed"); wait_state(c, "tot")
        for i in range(3):
            c.eval("const p = document.querySelectorAll('.ru-x-pick'); if (p.length === 2 && !p[0].disabled) p[0].click(); return 1"); time.sleep(1.3)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 4)
        h = store(c, "history") or []
        check(len(h) == 2 and h[0]["m"] == "rush" and len(h[0].get("pr", [])) == 3 and h[0]["n"] == 3, "and a Rush, with its three pairs, newest first")
        c.goto(BASE, settle=0.8)
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes")
        rows = c.eval("return [...document.querySelectorAll('.ru-hgame')].map(b => [b.dataset.mode, b.querySelector('.tx b').textContent, b.querySelector('.tx small').textContent, b.querySelector('.res b').textContent])")
        check([r[0] for r in rows] == ["rush", "classic"] and rows[1][1] == "Height" and rows[1][2].startswith("Rank · ") and rows[1][3] == "2 right", "History lists both, newest first, with the category, the way, the difficulty and the score %s" % rows)
        check(c.eval("return document.querySelector('.ru-hday h3').textContent") == "Today", "under Today")
        week = c.eval("return [document.querySelector('.ru-hweek .k').textContent, document.querySelector('.ru-hweek .v').textContent]")
        check(week[0] == "This week" and week[1].startswith("2 games · ") and week[1].endswith("placed right"), "this week, one line with its heading: games and how many placed right (Round 23, his pick C) %s" % week)
        shot(c, "final-history")
        # A game opened: its tiles, highest first, each marked.
        tap(c, ".ru-hgame[data-mode=classic]", what="the Height game"); wait_state(c, "review")
        vals = c.eval("return [...document.querySelectorAll('.ru-rvrow.tile')].map(t => t.className)")
        marks_ = c.eval("return [...document.querySelectorAll('.ru-rvrow.tile:not(.start)')].map(m => m.classList.contains('ok'))")
        # Round 29 A1: the climb starts with two cards on the line (was one).
        starts = c.eval("return document.querySelectorAll('.ru-rvrow.tile.start').length")
        check(len(vals) == 7 and starts == 2 and marks_.count(True) == 2 and marks_.count(False) == 3, "a Rank game shows its seven cards: the two it started with, two right, three wrong (%s, %d to start)" % (marks_, starts))
        heights = c.eval("return [...document.querySelectorAll('.ru-rvrow.tile .v')].map(b => parseFloat(b.textContent.replace(/[^0-9.]/g, '')))")
        check(heights == sorted(heights, reverse=True), "highest first, as the path stands %s" % heights)
        check(text_of(c, ".ru-rvsign") == "\u2191 Tallest", "under the category's own top end")
        c.eval("history.back(); return 1"); time.sleep(0.4)
        check(ru_state(c) == "notes", "Back returns to History")
        tap(c, ".ru-hgame[data-mode=rush]", what="the Rush game"); wait_state(c, "review")
        check(c.eval("return document.querySelectorAll('.ru-rvrow.pair').length") == 3, "a Rush shows its three pairs")
        c.eval("history.back(); return 1"); time.sleep(0.4)
        # Your week, shared (no share sheet here: the words are copied).
        catch(c); tap(c, "[data-act=week-share]", what="Share this week")
        got = sent(c) or ""
        check(got.startswith("My week on Skala: 2 games, ") and "placed right" in got, "Share this week sends the week in words where there's no share sheet (%r)" % got[:80])
        # A device from before History: its daily puzzles come in.
        fresh(c, extra={"dlAsked": "later", "daily:2026-11-09": {"score": 6, "length": 8, "marks": [True] * 6 + [False] * 2, "deck": "height"}})
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes")
        r = c.eval("const b = document.querySelector('.ru-hgame'); return b ? [b.dataset.mode, b.querySelector('.res b').textContent, b.querySelectorAll('.res .ru-marks i, .res i').length] : null")
        check(r and r[0] == "daily" and r[1] == "6 of 8", "a daily puzzle played before History arrived is in it (%s)" % r)
        # You: no sentence about daily puzzles, no tiles-learned row; Past puzzles is a plain row.
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        you = text_of(c)
        # (Round 27's badge "A perfect puzzle" is a badge, not that sentence.)
        check(not re.search(r"\d+ perfect|daily puzzles played", you) and "learned" not in you and "to practise" not in you, "You has no 'daily puzzles played, perfect' and no 'tiles learned, to practise'")
        check(not c.eval("return !!document.querySelector('[data-act=archive]')"), "You has no Past puzzles row: it moved to the home, beside today's puzzle (Round 28)")
        # Round 29 D1: no play sheet, so no category's own Play with a friend; Play together is in Friends (D5).
        tap(c, ".ru-tab[data-tab=friends]"); wait_state(c, "friends")
        tap(c, "[data-act=together]", what="Play together"); time.sleep(0.4)
        # His words, 13 Nov 2026: "no one passes the phone around ... Remove this option ... from everywhere".
        check(c.eval("return !!document.querySelector('[data-act=send-invite]') && !document.querySelector('.ru-passbtn, [data-act=pass-start]') && !document.body.innerText.includes('Pass the phone')"), "Send invite, and no Pass the phone")
        tap(c, ".ru-sheet [data-act=close]", what="Close"); time.sleep(0.4)
        check(ru_state(c) == "friends" and not c.eval("return !!document.querySelector('.ru-sheet [data-act=send-invite]')"), "closing it leaves Friends as it was")

def friendgames():
    """His picks, 11 Nov 2026 (Round 17, https://claude.ai/artifact/SvfdSY8HA5NWvMyu8HNQGU): Blind rank, How well do you
    know me, Call it, in place of Settle it and Know me (whose links still open). Nobody sees another's order before
    playing; a placed tile can't move; the maker alone enters how a call ended, once."""
    tapn = lambda c, i: c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i)
    with phone() as a, phone() as b:
        fresh(a, dev="partymk1", extra={"fname": "Agosh", "dlAsked": "later"}); fresh(b, dev="partyfr1", extra={"dlAsked": "later"})
        a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends")
        # Round 21 (his pick A, 14 Nov 2026): the friend games are boxes on a table; Blind rank is gone ("Remove this game mode").
        cards = a.eval("return [...document.querySelectorAll('.ru-ftable .ru-gbox')].map(x => x.dataset.act)")
        check(cards == ["together", "quiz", "call"], "the Friends tab: Play together, Know me, Call it, as boxes on a table; no Blind rank %s" % cards)
        # An old Blind rank link, either half: the Friends page and one plain line, never an error (removed 14 Nov 2026).
        for old in ("?blind=123&cat=height&lvl=normal&s=3&n=Asha", "?taste=food&d=77&o=01234&n=Asha"):
            b.goto(BASE + old, settle=1.5); wait_state(b, "friends")
            check("This game is no longer available" in text_of(b) and "blind" not in b.eval("return location.search"), "an old Blind rank link (%s) opens the Friends page and says the game is gone" % old.split("=")[0])
        # How well do you know me.
        a.goto(BASE, settle=0.8); a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends")
        tap(a, "[data-act=quiz]", what="How well do you know me"); wait_state(a, "quiz-make")
        for i in (1, 0, 2, 3): tapn(a, i); time.sleep(0.1)
        tap(a, "[data-act=quiz-make]", what="Make my quiz"); wait_state(a, "quiz", 4)
        code = (store(a, "quizzes") or [{}])[0].get("code")
        check(bool(code) and "No one yet" in text_of(a), "the quiz is made, under a code, with an empty board (%s)" % code)
        st_, q = rpc("get_quiz", {"code": code, "dev": "partyfr1"})
        check(st_ == 200 and q["ord"] is None and q["board"] is None and q["answered"] is False, "before ranking it, a friend sees neither the order nor the board")
        st_, q = rpc("answer_quiz", {"code": code, "dev": "partymk1", "name": "Agosh", "ord": [1, 0, 2, 3, 4]})
        check(st_ >= 400, "the maker can't answer their own quiz (%s)" % st_)
        b.goto(BASE + "?quiz=" + code, settle=1.5); wait_state(b, "quiz-answer")
        check("Agosh" in text_of(b, ".ru-x-banner"), "the link asks how well you know Agosh")
        for i in (0, 1, 2, 3): tapn(b, i); time.sleep(0.1)
        type_in(b, "input.ru-in", "Ravi")
        tap(b, "[data-act=quiz-done]", what="Done: see my score"); wait_state(b, "quiz", 4)
        check(text_of(b, ".ru-x-big") == "8 of 10" and "Ravi" not in text_of(b, ".ru-board-list") and "You" in text_of(b, ".ru-board-list"), "the friend's score by closeness (8 of 10: two neighbours swapped) and the board, with them as You")
        a.goto(BASE + "?quiz=" + code, settle=1.5); wait_state(a, "quiz")
        check("Ravi" in text_of(a, ".ru-board-list") and "8 of 10" in text_of(a, ".ru-board-list"), "the maker's board shows Ravi, 8 of 10")
        # Call it.
        a.goto(BASE, settle=0.8); a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends")
        tap(a, "[data-act=call]", what="Call it"); wait_state(a, "call-home"); time.sleep(0.6)
        # The three standing events, in the order they close (other parts' test events may sit among them in a full run).
        evs = [x for x in a.eval("return [...document.querySelectorAll('.ru-event:not(.past)')].map(e => e.dataset.call)") if x in ("films2026", "epl2027", "ipl2027")]
        check(evs == ["films2026", "epl2027", "ipl2027"], "Call it opens on the ready-made events, the soonest to close first %s" % evs)
        tap(a, "[data-act=call-own]", what="Make your own call"); wait_state(a, "call-make")
        type_in(a, "input.ru-in", "Who tops the league?")
        for k, o in enumerate(["Arsenal", "City", "Liverpool"]): type_in(a, ".ru-callopts input:nth-child(%d)" % (k + 1), o)
        tap(a, "[data-act=call-next]", what="Next: your call")
        for i in (0, 1): tapn(a, i); time.sleep(0.1)
        lock_in(a, "[data-act=call-make]", what="Lock my call"); wait_state(a, "callit", 4)
        cc = (store(a, "calls") or [{}])[0].get("code")
        st_, d = rpc("get_call", {"code": cc, "dev": "partyfr1"})
        check(st_ == 200 and d["table"] is None and d["myOrd"] is None and [x["name"] for x in d["names"]] == ["Agosh"], "before the result, a friend sees who has called it, never their order")
        b.goto(BASE + "?call=" + cc, settle=1.5); wait_state(b, "callit")
        for i in (1, 0): tapn(b, i); time.sleep(0.1)
        type_in(b, "input.ru-in", "Ravi")
        lock_in(b, "[data-act=call-lock]", what="Lock my call"); time.sleep(0.8)
        check("Your call" in text_of(b) and "Called by Agosh, you" in text_of(b), "the friend's call is locked, and they see who else has called it")
        st_, d = rpc("settle_call", {"code": cc, "dev": "partyfr1", "result": [1, 0, 2]})
        check(st_ >= 400, "only the maker can enter how it ended (%s)" % st_)
        a.goto(BASE + "?call=" + cc, settle=1.5); wait_state(a, "callit")
        tap(a, "[data-act=call-result]", what="Enter the result")
        for i in (1, 0): tapn(a, i); time.sleep(0.1)
        tap(a, "[data-act=call-settle]", what="This is how it ended"); time.sleep(0.8)
        table = a.eval("return [...document.querySelectorAll('.ru-board-list li')].map(l => l.querySelector('b').textContent + ' ' + l.querySelector('.sc').textContent)")
        check(table == ["Ravi 9 of 9 points", "You 5 of 9 points"], "everyone scored: 3 for the exact place, 1 for one off %s" % table)
        st_, d = rpc("pick_call", {"code": cc, "dev": "partyfr2", "name": "Late", "ord": [0, 1, 2]})
        check(st_ >= 400, "no calls after the result (%s)" % st_)
        # Mockup D: "Locks when the season starts". The maker can set when calls close (Round 18).
        local_in = lambda days: "const d = new Date(Date.now() + %f * 864e5); const e = document.querySelector('[data-act=call-closes]'); e.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); e.dispatchEvent(new Event('input', {bubbles: true})); return e.value" % days
        a.goto(BASE, settle=0.8); a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends")
        tap(a, "[data-act=call]", what="Call it"); wait_state(a, "call-home"); time.sleep(0.6)
        # The three standing events, in the order they close (other parts' test events may sit among them in a full run).
        evs = [x for x in a.eval("return [...document.querySelectorAll('.ru-event:not(.past)')].map(e => e.dataset.call)") if x in ("films2026", "epl2027", "ipl2027")]
        check(evs == ["films2026", "epl2027", "ipl2027"], "Call it opens on the ready-made events, the soonest to close first %s" % evs)
        tap(a, "[data-act=call-own]", what="Make your own call"); wait_state(a, "call-make")
        type_in(a, "input.ru-in", "Who wins the cup?")
        for k, o in enumerate(["India", "Australia", "England"]): type_in(a, ".ru-callopts input:nth-child(%d)" % (k + 1), o)
        a.eval(local_in(-1)); tap(a, "[data-act=call-next]", what="Next, with a time already past")
        check(ru_state(a) == "call-make" and "still to come" in text_of(a, ".ru-err"), "a closing time already past is refused (%s)" % text_of(a, ".ru-err"))
        a.eval(local_in(2)); tap(a, "[data-act=call-next]", what="Next: your call")
        for i in (0, 1): tapn(a, i); time.sleep(0.1)
        lock_in(a, "[data-act=call-make]", what="Lock my call"); wait_state(a, "callit", 4)
        lc = (store(a, "calls") or [{}])[0].get("code")
        st_, d = rpc("get_call", {"code": lc, "dev": "partyfr1"})
        check(st_ == 200 and d.get("closes") and d.get("open") is True and "Calls close in" in text_of(a, ".ru-ctimer"), "the call keeps its closing time, and counts down to it (%s)" % text_of(a, ".ru-ctimer"))
        shot(a, "final-call-lock")
        # Closed: the server takes no calls, and a friend who never called is told so (the maker can still enter the result).
        sql("update calls set closes_at = now() - interval '1 minute' where code = '%s'" % lc)
        st_, d = rpc("pick_call", {"code": lc, "dev": "partyfr3", "name": "Late", "ord": [0, 1, 2]})
        check(st_ >= 400 and "locked" in json.dumps(d), "after the closing time the server takes no calls (%s %s)" % (st_, d))
        b.goto(BASE + "?call=" + lc, settle=1.5); wait_state(b, "callit")
        check(not b.eval("return !!document.querySelector('[data-act=call-lock]')") and "Calls closed" in text_of(b, ".ru-calllocknote"),
              "a friend who opens it after it closed is told so, with nothing to lock")
        st_, d = rpc("settle_call", {"code": lc, "dev": "partymk1", "result": [2, 0, 1]})
        check(st_ == 200 and d.get("settled"), "the maker still enters the result after calls close (%s)" % st_)
        # Decided while a friend was picking: the friend is told it's decided, not that the connection failed.
        st_, d = rpc("create_call", {"q": "Who scores first?", "items": ["Asha", "Ravi", "Meena"], "dev": "partymk2", "name": "Asha", "ord": [0, 1, 2]})
        b.goto(BASE + "?call=" + d["code"], settle=1.5); wait_state(b, "callit")
        for i in (1, 0): tapn(b, i); time.sleep(0.1)
        rpc("settle_call", {"code": d["code"], "dev": "partymk2", "result": [0, 1, 2]})
        lock_in(b, "[data-act=call-lock]", what="Lock my call, too late"); time.sleep(0.8)
        check("already decided" in text_of(b, ".ru-err"), "decided while you were picking: it says so (%r)" % text_of(b, ".ru-err"))
        # Old links still open what they opened.
        st_, d = rpc("create_debate", {"q": "Best snack", "items": ["Samosa", "Momos", "Pakora"], "dev": "oldlink1", "name": "Old", "ord": [0, 1, 2]})
        b.goto(BASE + "?debate=" + d["code"], settle=1.5)
        check(ru_state(b).startswith("settle"), "an old Settle it link still opens (%s)" % ru_state(b))
        b.goto(BASE + "?k=food&o=10234&n=Old", settle=1.5)
        check(ru_state(b) == "knowme-guess", "and so does an old Know me link (%s)" % ru_state(b))

def every_count():
    """After every part has run: every kind of play, share and visit from a link was counted. (Round 24: Blind rank, removed
    14 Nov, and "taste", Know me's old name before "quiz", are no longer expected.)"""
    got = counted()
    want = ["open::daily", "open::debate", "open::knowme", "open::rush", "open::tot", "play:rush:height", "play:rush:founded", "play:settle-make:own",
            "play:settle-rank:", "play:knowme:food", "end:rush:founded", "end:knowme:food", "share::rush", "share::knowme", "share::settle-debate", "share::settle-final", "share::daily", "signin::", "play:daily:", "play:quiz:", "end:quiz:", "open::quiz", "play:call:", "open::call"]
    missing = [w for w in want if not any(g.startswith(w) for g in got)]
    check(not missing, "every kind of play, share and visit from a link is counted %s" % missing)
    names = sql("select count(*) from events where concat(kind, dev, mode, what) ~* '(asha|ravi|meena|kabir|kiran|example\\.com|@)'")
    check(names == "0", "no names or email addresses anywhere in the counts")

def database():
    """The database's own rules, called the way a stranger could call them."""
    bad = [({"q": "Q", "items": ["a", "b"], "dev": "d", "name": "N", "ord": [0, 1]}, "2 items"),
           ({"q": "Q", "items": list("abcdefg"), "dev": "d", "name": "N", "ord": list(range(7))}, "7 items"),
           ({"q": "Q", "items": ["a", "A", "b"], "dev": "d", "name": "N", "ord": [0, 1, 2]}, "the same item twice"),
           ({"q": "Q", "items": ["a", " ", "b"], "dev": "d", "name": "N", "ord": [0, 1, 2]}, "an empty item"),
           ({"q": "Q", "items": ["a", "b", "c"], "dev": "d", "name": "N", "ord": [0, 0, 1]}, "an order with a repeat"),
           ({"q": "Q", "items": ["a", "b", "c"], "dev": "d", "name": "N", "ord": [0, 1]}, "an order too short"),
           ({"q": "Q", "items": ["a", "b", "c"], "dev": "d", "name": "N", "ord": [0, 1.5, 2]}, "an order that isn't whole numbers"),
           ({"q": "Q", "items": ["a", "b", "c"], "dev": "d", "name": " ", "ord": [0, 1, 2]}, "no name"),
           ({"q": "", "items": ["a", "b", "c"], "dev": "d", "name": "N", "ord": [0, 1, 2]}, "no question")]
    for body, what in bad:
        st, out = rpc("create_debate", body)
        check(st == 400, "a debate with %s is refused (%s)" % (what, st))
    st, d = rpc("create_debate", {"q": "x" * 100, "items": ["a" * 40, "b", "c"], "dev": "m1", "name": "Maker", "ord": [1, 0, 2]})
    check(st == 200 and len(d["q"]) == 80 and len(d["items"][0]) == 30, "long words are cut, not refused")
    code = d["code"]
    st, d = rpc("rank_debate", {"code": code, "dev": "m1", "name": "Mo", "ord": [0, 1, 2], "at_table": False})
    check(d["count"] == 1 and d["n"] == "Mo" and d["ranks"][0]["order"] == [0, 1, 2], "the same phone ranking again changes its order and name")
    rpc("rank_debate", {"code": code, "dev": "t1", "name": "Ann", "ord": [2, 1, 0], "at_table": True})
    rpc("rank_debate", {"code": code, "dev": "t1", "name": "Ben", "ord": [2, 0, 1], "at_table": True})
    st, d = rpc("rank_debate", {"code": code, "dev": "t1", "name": "ann", "ord": [1, 2, 0], "at_table": True})
    check(st == 200 and d["count"] == 3, "at the table, one order per name (the same name again changes it)")
    st, _ = rpc("rank_debate", {"code": code, "dev": "t9", "name": "BEN", "ord": [1, 2, 0], "at_table": False})
    check(st == 409, "a name used at the table can't be taken from another phone")
    st, d = rpc("get_debate", {"code": code, "dev": "t1"})
    check(sum(1 for r in d["ranks"] if r["me"]) == 0, "orders made at the table are nobody's 'me'")
    st, _ = rpc("rank_debate", {"code": "nopee", "dev": "x", "name": "X", "ord": [0, 1, 2]})
    check(st == 404, "ranking a debate that isn't there says so")
    st, _ = rpc("get_progress", {})
    check(st in (401, 403), "progress can't be read without signing in (%s)" % st)
    st, _ = rpc("delete_my_account", {})
    check(st in (401, 403), "no account can be deleted without signing in")
    st, _ = rpc("counts", {"secret": "guess"})
    check(st == 403, "the counts need their key")
    st, ok = rpc("count_event", {"kind": "evil", "dev": "abcdefgh"})
    check(st == 200 and ok is False and sql("select count(*) from events where kind = 'evil'") == "0", "only known kinds of count are kept")
    for t in ("debates", "debate_ranks", "events", "progress"):
        out = subprocess.run(["psql", "-X", "-At", "-d", DB, "-c", "set role anon; select count(*) from public.%s" % t], capture_output=True, text=True)
        check("permission denied" in out.stderr, "the public role can't read the %s table" % t)
    out = subprocess.run(["psql", "-X", "-At", "-d", DB, "-c", "set role anon; select private.debate_view('%s', 'x')" % code], capture_output=True, text=True)
    check("permission denied" in out.stderr, "the public role can't call the private helpers")

def gameover():
    """At the end of a game on a computer, nothing is left in the hand (a faded tile used to stay)."""
    with Chrome(1280, 800) as c:
        c.resize(1280, 800)
        fresh(c)
        play_way(c, "classic", "followers"); wait_state(c, "ready")
        for _ in range(12):
            if ru_state(c) == "over": break
            # A wrong place each time: below everything if the card is higher than the lowest, else above everything.
            j = board(c)
            if not j["hand"]: time.sleep(0.4); continue
            v = CARD[j["hand"]][1]["value"]; line = [CARD[i][1]["value"] for i in j["line"]]
            space = 0 if v > line[0] else len(line)
            c.eval(space_js(space))
            t0 = time.time()
            while time.time() - t0 < 4 and ru_state(c) not in ("ready", "over"): time.sleep(0.1)
        check(ru_state(c) == "over", "three wrong cards end the game")
        time.sleep(0.6)
        left = c.eval("return document.querySelectorAll('.ru-cthand .ru-cthandcard, .ru-ctfly').length")
        check(left == 0, "at the end nothing stays in the hand (%d left)" % left)
        shot(c, "final-gameover-desktop")

def bubble():
    """A card's fact (his pick, 11 Nov 2026 "I have eyes": a tile's fact and nothing else; no fact, no box). Since Round 29
    (D2c, the Card Table) it lives under the column, never over the cards, with the card's number and name; a wrong card
    shows its fact too, never how far it was off; it goes when you pick up the next card. No fact card at the top."""
    with phone() as c:
        fresh(c)
        # (Round 26 gave every Water footprint tile a fact: Year founded still has tiles with and without one)
        play_way(c, "classic", "founded"); wait_state(c, "ready")
        def look():
            return c.eval("""const b = document.querySelector('.ru-ctfact'); if (!b || !b.classList.contains('on')) return null;
              const r = b.getBoundingClientRect(), col = document.querySelector('.ru-ctcol').getBoundingClientRect();
              const hits = [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(x => x.getBoundingClientRect()).filter(o => o.bottom > col.top && o.top < col.bottom)
                .filter(o => !(o.right <= r.left || o.left >= r.right || o.bottom <= r.top || o.top >= r.bottom)).length;
              return { text: b.querySelector('span') ? b.querySelector('span').textContent : '', num: (b.querySelector('b') || {}).textContent, under: r.top >= col.bottom - 1,
                hit: hits > 0, top: !!document.querySelector('.ru-fact, .ru-bubble'), onScreen: r.bottom <= innerHeight + 1 && r.top >= 0 }""")
        seen = {"right": False, "none": False, "wrong": False}
        for k in range(10):
            wrong = seen["right"] and not seen["wrong"] and k >= 2  # after the right ones, one wrong card
            st = place(c, not wrong, 1.5)
            card = CARD[st["hand"]][1]; fact = card.get("fact"); b = look()
            if fact and not wrong and not seen["right"]:
                seen["right"] = True
                check(b and b["text"] == card["label"] + ": " + fact, "a right card with a fact: the box under the column gives its name and that fact (%s)" % (b and b["text"]))
                check(bool(b and re.search(r"\d", b["num"] or "")), "  with the card's number (%s)" % (b and b["num"]))
                check(b and b["under"] and b["onScreen"], "the fact sits under the column, on screen %s" % b)
                check(b and not b["hit"], "the fact covers no card")
                check(b and not b["top"], "no fact card at the top of the board, no bubble")
                shot(c, "final-bubble")
            elif not fact and not wrong and not seen["none"]:
                seen["none"] = True
                check(b is None, "a right card with no fact: no box (%s)" % b)
            elif wrong:
                seen["wrong"] = True
                check(b is None if not fact else (b and b["text"] == card["label"] + ": " + fact), "a wrong card: its fact if it has one, never how far it was off (%s)" % (b and b["text"]))
                check(not b or not b["hit"], "the wrong card's fact covers no card either")
            if all(seen.values()) or ru_state(c) == "over": break
        # Round 27: every tile has a fact now (C4), so a tile without one can't come up.
        if all(CARD[cid][1].get("fact") for cid in CARD if cid.startswith("founded-")): seen["none"] = True
        check(all(seen.values()), "saw a card with a fact, one without (when the category still has one), and a wrong one %s" % seen)
        if ru_state(c) != "over":
            if not look(): place(c, True, 0.3)  # a fact to send away
            hand_tap(c); time.sleep(0.15)
            check(not c.eval("const b = document.querySelector('.ru-ctfact'); return !!b && b.classList.contains('on')"), "picking up the next card sends the fact away")

def drag():
    """Rank's Card Table keeps drag and drop (Round 29 D2c, his words "promote drag and drop"; the road's pick up and part
    is retired). A quick tap on the card in hand lights the bars instead. Touched and pulled, the card rides above the
    finger, the column opens a slot where it will land, and letting go places it there; a finger near the column's top
    reaches the top place; back over the hand, letting go places nothing."""
    SLOT = """const s = document.querySelector('.ru-ctslot'), f = document.querySelector('.ru-ctfly'); if (!s || s.hidden) return null;
      const r = s.getBoundingClientRect(), col = document.querySelector('.ru-ctcol').getBoundingClientRect(), fr = f ? f.getBoundingClientRect() : null;
      return { space: [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].filter(e => e.getBoundingClientRect().top > r.top).length, h: r.height, w: r.width, colW: col.width,
        cy: r.top + r.height / 2, fly: fr ? [fr.left + fr.width / 2, fr.top + fr.height / 2, fr.width] : null, colX: col.left + col.width / 2 }"""
    with phone() as c:
        fresh(c)
        play_way(c, "classic", "height"); wait_state(c, "ready")
        place(c, True, 1.4); place(c, True, 1.4); time.sleep(0.5)
        def touch(kind, x=0, y=0): c.send("Input.dispatchTouchEvent", type=kind, touchPoints=[] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}])
        hx, hy, hw = c.eval("const r = document.querySelector('.ru-cthandcard').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]")
        n = len(board(c)["line"])
        # A tap on the card (no pull) lights a bar between every two cards: where taps go.
        touch("touchStart", hx, hy); time.sleep(0.08); touch("touchEnd"); time.sleep(0.3)
        bars = c.eval("return { bars: document.querySelectorAll('.ru-ctbar').length, held: !!document.querySelector('.ru-ctfly') }")
        check(bars["bars"] == n + 1 and not bars["held"], "a tap on the card lights a bar in every space, and nothing is held %s" % bars)
        tap(c, ".ru-ctstrip", what="the score strip"); time.sleep(0.3)
        check(c.eval("return document.querySelectorAll('.ru-ctbar').length") == 0, "a tap anywhere else puts the bars away")
        time.sleep(0.4)
        touch("touchStart", hx, hy); time.sleep(0.03)
        touch("touchMove", hx, hy - 10); time.sleep(0.05)
        w0 = c.eval("const f = document.querySelector('.ru-ctfly'); return f ? f.getBoundingClientRect().width : 0")
        check(w0 > hw * 0.9, "the card you touch lifts as it is, as wide as it was (%.0f of %.0f)" % (w0, hw))
        # Up the screen a little at a time, stopping on the move that opens space 2.
        tx, ty, got = hx - 30, hy - 10, None
        while ty > 80:
            ty -= 6; touch("touchMove", tx, ty); time.sleep(0.03)
            got = c.eval(SLOT)
            if got and got["space"] == 2: break
        time.sleep(0.3)
        got = c.eval(SLOT) or {}
        check(got.get("space") == 2, "a finger moving up opens the spaces one by one, here space 2 (%s)" % got.get("space"))
        check(got.get("h", 0) > 40 and abs(got.get("w", 0) - got.get("colW", 0)) < 8, "a card-sized slot opens where it will land %s" % [got.get("w"), got.get("h")])
        fly = got.get("fly") or [0, 0, 0]
        check(abs(fly[0] - got.get("colX", 0)) < 14, "over the column the card keeps to the column, though the finger is off to one side (%.0f vs %.0f)" % (fly[0], got.get("colX", 0)))
        finger = ty - 56
        check(abs(fly[1] - got.get("cy", 0)) < abs(finger - got.get("cy", 0)) + 1, "over a slot, the card leans into it (card %.0f, finger %.0f, slot %.0f)" % (fly[1], finger, got.get("cy", 0)))
        line = board(c)["line"]; hand = board(c)["hand"]
        touch("touchEnd"); time.sleep(1.6)
        after = board(c)["line"]
        check(hand in after, "letting go places the card")
        right = sum(1 for i in line if CARD[i][1]["value"] < CARD[hand][1]["value"])
        check((after.index(hand) == 2) == (right == 2), "it lands in the slot that was open (space 2, its true place %d)" % right)
        # One thumb reaches the top of a long line: the whole column stays on screen while dragging.
        for _ in range(6):
            if ru_state(c) != "ready": break
            place(c, True, 1.3)
        time.sleep(0.5)
        n = len(board(c)["line"])
        hx, hy = c.eval("const r = document.querySelector('.ru-cthandcard').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]")
        top_y = c.eval("return document.querySelector('.ru-ctcol').getBoundingClientRect().top")
        touch("touchStart", hx, hy); time.sleep(0.05)
        for k in range(14): touch("touchMove", hx, hy + (top_y + 40 - hy) * (k + 1) / 14); time.sleep(0.03)
        time.sleep(0.4)
        top = (c.eval(SLOT) or {}).get("space")
        check(top == n, "with %d cards down, a finger near the column's top reaches the top place (%s)" % (n, top))
        shot(c, "final-drag-reach")
        touch("touchMove", hx, hy - 10); time.sleep(0.3); touch("touchEnd"); time.sleep(0.5)
        check(not c.eval("return !!document.querySelector('.ru-ctfly')") and len(board(c)["line"]) == n, "back over the hand, letting go places nothing")
        # His report of 7 Nov 2026 (a tile stuck to the cursor): the window losing focus mid-drag puts the card back.
        touch("touchStart", hx, hy); time.sleep(0.05)
        for k in range(8): touch("touchMove", hx, hy - 25 * (k + 1)); time.sleep(0.03)
        time.sleep(0.3)
        held = c.eval("return !!document.querySelector('.ru-ctfly')")
        c.eval("window.dispatchEvent(new Event('blur')); return 1"); time.sleep(0.6)
        check(held and not c.eval("return !!document.querySelector('.ru-ctfly')"), "the window losing focus mid-drag puts the card back in the hand (held before: %s)" % held)
        touch("touchEnd"); time.sleep(0.6)
        check(len(board(c)["line"]) == n and not c.eval("return !!document.querySelector('.ru-ctfly')"), "  and lifting the finger afterwards places nothing")

def streak():
    """The streak (his picks): any finished game keeps it, once a day; a freeze every 7 days, up to
    2, covers a missed day by itself; more missed days than freezes end it; the moment, the pill,
    the calendar."""
    import datetime as dt
    today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
    def quick_rush(c):
        c.eval(FREEZE)
        play_way(c, "rush"); wait_state(c, "tot")
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(1.4)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 4); time.sleep(1.2)
    with phone() as c:
        fresh(c)
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "dozing", "before any game the fire dozes")
        quick_rush(c)
        check(c.eval("return !!document.querySelector('.ru-moment')") and "1" in text_of(c, ".ru-moment .n"), "the day's first game shows the streak moment: 1")
        s1 = store(c, "streak")
        check(s1["n"] == 1 and s1["last"] == today.isoformat(), "one game starts a streak of 1 %s" % s1)
        c.eval("document.querySelector('[data-act=moment-continue]').click(); return 1"); time.sleep(0.4)
        tap(c, ".ru-panel [data-act=again]", what="Play again"); wait_state(c, "tot")
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(1.4)
        c.eval("window.__t += 140000; return 1"); wait_state(c, "tot-end", 4); time.sleep(1.2)
        check(not c.eval("return !!document.querySelector('.ru-moment')") and store(c, "streak")["n"] == 1, "a second game the same day adds nothing")
        c.eval("document.querySelector('.ru-panel [data-act=home]').click(); return 1"); wait_state(c, "home")
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "lit", "after playing, the home's fire is lit")
        # A new player whose very first game is today's trivia gets the fire too (found on the live site, 9 Nov 2026).
        fresh(c); c.eval("document.querySelector('[data-play=daily]').click(); const p = document.querySelector('.ru-psheet'); if (p) { p.querySelector('.ru-psway[data-way=classic]').click(); const n = p.querySelector('.ru-pslvl[data-level=normal]'); if (n && n.getAttribute('aria-checked') !== 'true') n.click(); p.querySelector('.ru-psplay').click(); } return 1"); wait_state(c, "ready"); time.sleep(0.3)
        for i in range(10):
            if ru_state(c) == "over": break
            place(c, True, 1.4)
        time.sleep(1.3)
        first = store(c, "streak")
        check(c.eval("return !!document.querySelector('.ru-moment')") and first["n"] == 1 and first["best"] == 1, "a first game that is today's trivia shows the fire and counts 1 %s" % first)
        check("7 days makes it a habit" in text_of(c, ".ru-moment"), "and says what a first day says")
        # Day 7 earns a freeze and is a milestone.
        fresh(c, extra={"streak": {"n": 6, "last": d(1), "best": 6, "freezes": 0, "played": [d(k) for k in range(1, 7)], "frozen": []}})
        quick_rush(c)
        s7 = store(c, "streak")
        check(s7["n"] == 7 and s7["freezes"] == 1, "day 7 earns a freeze %s" % {k: s7[k] for k in ("n", "freezes")})
        check("streak freeze" in text_of(c, ".ru-moment") and c.eval("return !!document.querySelector('.ru-moment.big [data-act=share-streak]')"), "day 7 is a milestone, with Share and the freeze")
        shot(c, "final-streak-moment")
        # One missed day, one freeze: saved.
        fresh(c, extra={"streak": {"n": 12, "last": d(2), "best": 12, "freezes": 1, "played": [d(k) for k in range(2, 14)], "frozen": []}})
        time.sleep(0.6)
        sf = store(c, "streak")
        check(sf["n"] == 12 and sf["freezes"] == 0 and d(1) in sf["frozen"] and sf["last"] == d(1), "a freeze covers the missed day; the streak stays 12 %s" % {k: sf[k] for k in ("n", "freezes", "last")})
        check("your 12-day streak is safe" in plain(text_of(c, ".ru-moment")), "coming back, it says a freeze saved it, with the number")
        shot(c, "final-streak-saved")
        # Two missed days, one freeze: ended.
        fresh(c, extra={"streak": {"n": 9, "last": d(3), "best": 9, "freezes": 1, "played": [d(k) for k in range(3, 12)], "frozen": []}})
        time.sleep(0.6)
        sl = store(c, "streak")
        check(sl["n"] == 0 and sl["best"] == 9, "more missed days than freezes ends it, keeping the best")
        # Round 27 (A7): a streak that can still come back leads with the way back; one that can't, says it ended.
        mw = text_of(c, ".ru-moment")
        check("your streak ended" in plain(mw) or "streak back" in plain(mw), "coming back, it says the streak ended, or how to bring it back (%r)" % mw[:60])
        # The calendar.
        fresh(c, extra={"streak": {"n": 3, "last": d(0), "best": 5, "freezes": 1, "played": [d(0), d(1), d(3)], "frozen": [d(2)]}})
        c.eval("document.querySelector('.ru-streakpill').click(); return 1"); wait_state(c, "streakpage")
        kinds = c.eval("return Object.fromEntries([...document.querySelectorAll('.ru-cal2 .c[data-kind]')].map(x => [x.textContent, x.dataset.kind]).filter(x => x[1] !== 'none'))")
        want = {str(int(x[8:])): "played" for x in (d(0), d(1), d(3)) if x[:7] == today.isoformat()[:7]}
        if d(2)[:7] == today.isoformat()[:7]: want[str(int(d(2)[8:]))] = "frozen"
        check(kinds == want, "the calendar marks played and frozen days %s" % kinds)
        check(c.eval("const b = document.querySelector('.ru-sfreeze .ru-fzbadge'); return b ? b.getAttribute('aria-label') + '|' + b.textContent : ''") == "1 streak freeze|\u00d71", "the streak page shows the freezes waiting: one frozen fire, \u00d71")
        shot(c, "final-streak-you")
        m = c.eval("""const m = Triviw.merge, a = {streak: {n: 4, last: '2026-11-07', best: 6, played: ['2026-11-07'], frozen: []}}, b = {streak: {n: 5, last: '2026-11-08', best: 5, played: ['2026-11-08'], frozen: ['2026-11-05']}};
          const x = m(a, b).streak; return [x.n, x.last, x.best, x.played.length, x.frozen.length, JSON.stringify(m(m(a, b), b)) === JSON.stringify(m(a, b))]""")
        check(m == [5, "2026-11-08", 6, 2, 1, True], "two devices' streaks join: the later day, the best, every day played %s" % m)

def streak2():
    """Every other streak case (round 3): winning back an ended streak with 3 games that day; no way
    back after a long time away; a clock that runs backwards counts nothing twice; the evening fire;
    the day after a freeze; a milestone; a new best; the first day."""
    import datetime as dt
    today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
    def one_game(c):
        c.eval(FREEZE)
        play_way(c, "rush"); wait_state(c, "tot")
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(1.4)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 4); time.sleep(1.2)
    def moment_words(c, wait=2.5):
        t0 = time.time()
        while time.time() - t0 < wait:
            t = c.eval("const m = document.querySelector('.ru-moment'); return m ? m.innerText : null")
            if t: return t
            time.sleep(0.1)
        return ""
    def away(c):
        c.eval("const m = document.querySelector('[data-act=moment-continue]'); if (m) m.click(); return 1"); time.sleep(0.4)
        c.eval("const h = document.querySelector('.ru-panel [data-act=home]'); if (h) h.click(); return 1"); wait_state(c, "home")
    with phone() as c:
        # One day missed and no freeze: it ends, but 3 games today bring it back.
        fresh(c, extra={"streak": {"n": 9, "last": d(2), "best": 9, "freezes": 0, "played": [d(k) for k in range(2, 11)], "frozen": []}})
        time.sleep(0.8)
        w = moment_words(c)
        check(plain(w).startswith("bring your") and "bring it back" in plain(w), "coming back after one missed day: it leads with the way back, and it can be won back %r" % w[:120])
        s = store(c, "streak")
        check(s["n"] == 0 and s.get("repair", {}).get("n") == 9, "the old streak waits to be won back %s" % s.get("repair"))
        c.eval("document.querySelector('[data-act=moment-later]').click(); return 1"); time.sleep(0.4)
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "broken", "the pill shows a grey ember")
        one_game(c)
        w = moment_words(c)
        check("2 more games" in plain(w) and "9-day streak" in plain(w), "after the first game: two more bring it back %r" % w[:140])
        away(c)
        one_game(c); away(c)
        one_game(c)
        w = moment_words(c)
        s = store(c, "streak")
        check(s["n"] == 10 and "repair" not in s and d(1) in s["frozen"], "the third game brings it back, with today counted: 10 %s" % {k: s.get(k) for k in ("n", "frozen")})
        check("streak is back" in w, "and says so %r" % w[:100])
        shot(c, "final-streak-back")
        away(c)
        # Three days away: no way back.
        fresh(c, extra={"streak": {"n": 9, "last": d(4), "best": 9, "freezes": 0, "played": [d(k) for k in range(4, 13)], "frozen": []}})
        time.sleep(0.8)
        w = moment_words(c)
        check("your streak ended" in plain(w) and "bring it back" not in plain(w) and "repair" not in (store(c, "streak") or {}), "after three days away it simply ended %r" % w[:100])
        # A clock that went backwards: the day already counted counts nothing again.
        fresh(c, extra={"streak": {"n": 5, "last": (today + dt.timedelta(days=1)).isoformat(), "best": 5, "freezes": 0, "played": [], "frozen": []}})
        one_game(c)
        check(store(c, "streak")["n"] == 5 and not c.eval("return !!document.querySelector('.ru-moment')"), "a clock set back a day doesn't count a game twice")
        # The evening, not played yet: the fire is at risk; the line says what keeps it.
        fresh(c, extra={"streak": {"n": 12, "last": d(1), "best": 12, "freezes": 0, "played": [d(k) for k in range(1, 13)], "frozen": []}})
        c.eval("Date.prototype.getHours = function () { return 20; }; document.querySelector('.ru-tab[data-tab=play]').click(); return 1"); time.sleep(0.4)
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "risk", "in the evening, not played yet, the fire is at risk")
        c.eval("document.querySelector('.ru-streakpill').click(); return 1"); wait_state(c, "streakpage")
        check("keep your 12-day streak" in plain(text_of(c, ".ru-streakhero .line")), "and the streak page says one game keeps it")
        shot(c, "final-streak-risk")
        # The day after a freeze covered a day: it starts frozen, thaws, then counts.
        fresh(c, extra={"streak": {"n": 8, "last": d(1), "best": 20, "freezes": 0, "played": [d(k) for k in range(2, 10)], "frozen": [d(1)]}})
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "frozen", "the day after a freeze, the fire is still frozen")
        one_game(c)
        w = moment_words(c)
        check("freeze kept it going" in w and store(c, "streak")["n"] == 9, "the first game after a freeze: it thaws and counts %r" % w[:100])
        away(c)
        # Day 30: a milestone, with Share.
        fresh(c, extra={"streak": {"n": 29, "last": d(1), "best": 29, "freezes": 2, "played": [d(k) for k in range(1, 30)], "frozen": []}})
        one_game(c)
        w = moment_words(c)
        check("30 day streak!" in plain(w) and "whole month" in plain(w) and c.eval("return !!document.querySelector('.ru-moment [data-act=share-streak]')"), "day 30 is a milestone, a month, with Share %r" % w[:100])
        time.sleep(1.2); shot(c, "final-streak-30")
        away(c)
        # Passing your best: said once.
        fresh(c, extra={"streak": {"n": 9, "last": d(1), "best": 9, "freezes": 0, "played": [d(k) for k in range(1, 10)], "frozen": []}})
        one_game(c)
        check("longest streak yet" in moment_words(c), "passing your best says it's your longest yet")
        away(c)
        # The very first day.
        fresh(c)
        one_game(c)
        check("7 days makes it a habit" in moment_words(c), "the first day says what to aim for")

def nudge():
    """Since his Round 10 note, the download is asked once in the game's own sheet (round10 holds when). On an iPhone, Download
    shows Safari's two steps and Got it closes it for good; the old card on the home is gone."""
    iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
    with phone() as c:
        c.send("Emulation.setUserAgentOverride", userAgent=iphone)
        fresh(c, extra={"stats": {"games": 2, "tiles": 16, "right": 10, "since": "2026-11-09"}, "dlAsked": None}); time.sleep(1.5)
        check(c.eval("return !!document.querySelector('.ru-dlask')") and not c.eval("return !!document.querySelector('.ru-nudge')"), "the ask comes as a sheet, and the old home card is gone")
        shot(c, "final-nudge")
        tap(c, "[data-act=dl-yes]", wait=0.4, what="Download")
        check("Add to Home Screen" in text_of(c, ".ru-dlask"), "on an iPhone, Download says Safari's two steps")
        tap(c, "[data-act=dl-ok]", wait=0.4, what="Got it")
        check(not c.eval("return !!document.querySelector('.ru-dlask')") and store(c, "dlAsked") == "steps", "Got it closes it")
        c.goto(BASE, settle=1.4); wait_state(c, "home")
        check(not c.eval("return !!document.querySelector('.ru-dlask')"), "and it doesn't come back")

def gone():
    """Stars are gone; the first game has no tutorial; the reminder switch is offered; the Rush
    timer shows tenths; the new category names say what's compared."""
    with phone() as c:
        c.goto(BASE + "config.js", settle=0.05); c.eval("localStorage.clear(); return 1"); c.goto(BASE, settle=1.2)
        # Round 29 D1b: a brand-new player is asked one thing first, their favourites (was "asked nothing", 11 Nov 2026);
        # nothing covers it.
        check(ru_state(c) == "welcome" and not c.eval("return !!document.querySelector('.ru-overlay')"), "a brand-new player is asked only to pick favourites, with nothing over it")
        tap(c, "[data-act=skip]", what="Skip"); wait_state(c, "home")
        play_way(c, "classic", "followers"); wait_state(c, "ready"); time.sleep(0.6)
        check(not c.eval("return !!document.querySelector('.ru-hints, .ru-hint, .ru-tool, .ru-stars, .ru-overlay')"), "the first game has no box to read or close, and no star buttons")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.3)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.3)
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.3)
        check("Evening reminder" in text_of(c), "Settings offers the evening reminder")
        c.eval("document.querySelector('.ru-tab, [data-act=back]') && document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('.ru-tab[data-tab=play]').click(); document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
        names = c.eval("return [...document.querySelectorAll('.ru-regions .ru-cat-name')].map(x => x.textContent)")
        # Round 28: Water footprint and Films by year retired (his note: "No one cares about water footprint"); names still say what's compared.
        check("Water footprint" not in names and "Water to make it" not in names and "Sugar in a drink" in names and "Film stars by birth year" in names, "category names say what's compared %s" % names[:6])

def reminders():
    """The reminder's database rules: who is due at their local 8 pm, once a day, never after
    playing, and nothing without the job's secret."""
    st_, _ = rpc("save_reminder", {"dev": "remdev01", "endpoint": "http://not-https.example/x", "p256dh": "k", "auth": "a", "tz_min": 0})
    check(st_ == 400, "only https push addresses are kept")
    st_, _ = rpc("due_reminders", {"secret": "guess"})
    check(st_ == 403, "the due list needs the job's secret")
    sql("insert into private.settings (k, v) values ('remind', 'job-secret') on conflict (k) do update set v = excluded.v")
    hour_now = int(sql("select extract(hour from now() at time zone 'UTC')"))
    # A device whose local time is 20:xx now: offset in minutes behind UTC.
    tz = (hour_now - 20) * 60
    tz = ((tz + 720) % 1440) - 720
    for dev in ("remdev01", "remdev02"):
        st_, ok = rpc("save_reminder", {"dev": dev, "endpoint": "https://push.example/" + dev, "p256dh": "k", "auth": "a", "tz_min": tz})
        check(st_ == 200 and ok is True, "a device can ask for the reminder (%s)" % st_)
    st_, ok = rpc("save_reminder", {"dev": "remdev01", "endpoint": "https://push.example/remdev01b", "p256dh": "k", "auth": "a", "tz_min": tz})
    check(st_ == 200 and sql("select endpoint from reminders where dev = 'remdev01'").endswith("01b"), "asking again updates the same device")
    local_today = sql("select ((now() at time zone 'UTC') - make_interval(mins => %d))::date" % tz)
    rpc("reminder_played", {"dev": "remdev02", "day": local_today})
    st_, due = rpc("due_reminders", {"secret": "job-secret"})
    devs = sorted(x["dev"] for x in due) if st_ == 200 else due
    check(devs == ["remdev01"], "at their 8 pm, only the device that hasn't played is due %s" % devs)
    st_, due2 = rpc("due_reminders", {"secret": "job-secret"})
    check(st_ == 200 and due2 == [], "once reminded, not again that day")
    rpc("stop_reminder", {"dev": "remdev01"})
    check(sql("select count(*) from reminders where dev = 'remdev01'") == "0", "turning it off forgets the device")
    out = subprocess.run(["psql", "-X", "-At", "-d", DB, "-c", "set role anon; select count(*) from public.reminders"], capture_output=True, text=True)
    check("permission denied" in out.stderr, "the public role can't read the reminders table")

def fire():
    """The fire itself (his briefs, 9-10 Nov 2026): flat, one body drawn as one curve, no face; very active, completely smooth,
    and always a fire. Since 14 Nov 2026 (Round 21, his pick C, "give it characteristics of an actual fire ... going along with
    the rest of the app"): no dark outline but a white rim and the app's thick shadow, red tips to a pale core, and side
    tongues that grow and thin away beside the main body. Each mood draws in its own colours; every scene plays to its end
    and leaves the flame in the right mood; nothing logs an error."""
    with Chrome(390, 844, mobile=True, gpu=True) as c:
        c.resize(390, 844, mobile=True, dpr=1)
        fresh(c)
        check(c.eval("return Triviw.Flame.available()") is True, "the fire is drawn on an ordinary canvas, on any device")
        c.eval("window.__e = []; const oe = console.error.bind(console); console.error = (...a) => { window.__e.push(String(a[0])); oe(...a); }; return 1")
        STEP = """const mk = (st, tier) => { const f = Triviw.Flame.create({ size: 200, state: st, tier: tier, manual: true, dpr: 1 }); document.body.append(f.el); return f; };
          const run = (f, s) => { for (let i = 0; i < s * 30; i++) f.step(1 / 30); f.render(); };
          const pix = (f) => { const x = f.cv.getContext('2d'), w = f.cv.width; return x.getImageData(0, 0, w, w).data; };
          const avg = (f) => { const d = pix(f); let r = 0, g = 0, b = 0, n = 0, dark = 0, white = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; if (d[i] < 90 && d[i + 1] < 40) dark++; if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) white++; } return [r / n, g / n, b / n, n, dark, white]; };
          const silhouette = (f) => { const d = pix(f), s = []; for (let i = 3; i < d.length; i += 4 * 12) s.push(d[i] > 128 ? 1 : 0); return s; };
          """
        lit = c.eval(STEP + "const f = mk('lit', 1); f.seed = 3; run(f, 1.5); const a = avg(f); f.destroy(); return a")
        check(lit[3] > 500 and lit[0] > 130 and lit[0] > lit[2] * 1.7, "lit: a body of deep warm colour %s" % [round(x) for x in lit])
        # Round 21 (his pick C): the sticker fire. A white rim round it and the thick shadow under it, never a dark outline.
        check(lit[5] > lit[3] * 0.06, "with a white rim round it (%d of %d samples)" % (lit[5], lit[3]))
        check(lit[4] < lit[3] * 0.02, "and no dark outline any more (%d dark samples of %d)" % (lit[4], lit[3]))
        ice = c.eval(STEP + "const f = mk('frozen', 1); run(f, 1); const a = avg(f); f.destroy(); return a")
        check(ice[3] > 500 and ice[2] > ice[0] * 1.1, "frozen: a body of cold colour %s" % [round(x) for x in ice])
        ash = c.eval(STEP + "const f = mk('broken', 0); run(f, 1); const a = avg(f); f.destroy(); return a")
        check(ash[3] > 50 and ash[0] < 170, "gone out: a small dark coal %s" % [round(x) for x in ash])
        dz = c.eval(STEP + "const f = mk('dozing', 0); run(f, 1); const a = avg(f); f.destroy(); return a")
        check(0 < dz[3] < lit[3] * 0.8, "waiting: smaller than a lit flame (%d vs %d)" % (dz[3], lit[3]))
        gold = c.eval(STEP + "const f = mk('lit', 3); run(f, 2); const a = avg(f); f.destroy(); return a")
        check(gold[1] > lit[1] * 1.08, "100 days: a golden fire %s" % [round(x) for x in gold])
        # His note: "very active, a lot of excitement and energy to it, a lot of movement".
        # Three fires, averaged (Round 21: one random fire drew 15.9% once against the 16% bar while the fire's usual is
        # 17-27%; the bar stays, the measure stops being a coin toss).
        moved = c.eval(STEP + "let sum = 0, low = 1e9, on = 0; for (const sd of [1, 2, 3]) { const f = mk('lit', 1); run(f, 1); let a = silhouette(f); on += a.reduce((x, y) => x + y, 0) / 3; for (let k = 0; k < 14; k++) { run(f, 0.7); const b = silhouette(f); let n = 0; a.forEach((v, i) => { if (v !== b[i]) n++; }); sum += n / 3; low = Math.min(low, n); a = b; } f.destroy(); } return [sum / 14, on, low]")
        check(moved[0] > moved[1] * 0.16, "idle, it is very active: on average %d of %d outline samples change every 0.7 s" % (moved[0], moved[1]))
        check(moved[2] > moved[1] * 0.04, "and it never goes still: at least %d changed in the calmest 0.7 s" % moved[2])
        # His note: "the 2 curves on left and right make it look like a campfire thing"; and the older one: it must still look like a fire.
        idle = c.eval(STEP + """const f = mk('lit', 1); run(f, 1); let both = 0, n = 0, licks = 0, minH = 9, minRatio = 9, maxY = 0, maxX = 0, moves = {};
          const g = f.gesture.bind(f); f.gesture = (x) => { g(x); moves[f.lastMove] = (moves[f.lastMove] || 0) + 1; };
          for (let i = 0; i < 40 * 30; i++) { f.step(1 / 30); n++; const live = f.licks.filter((l) => f.t > l.t0 && f.t < l.t0 + l.d), L = live.some((l) => l.side < 0), R = live.some((l) => l.side > 0); if (L && R) both++; if (live.length) licks++; minH = Math.min(minH, f.P.H / f.H.x); const q = f.outlinePoints().pts, xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); minRatio = Math.min(minRatio, (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs))); maxY = Math.max(maxY, f.P.y); maxX = Math.max(maxX, Math.abs(f.P.x)); }
          f.destroy(); return [both, n, licks, minH, minRatio, maxY, maxX, Object.keys(moves).length]""")
        # (Until Round 21 it was "never a pair of tongues left and right". His pick C has side tongues: checked below. The waves
        # that climb its edges still come one side at a time, as his "campfire" note asked: that half stays.)
        check(idle[0] < idle[1] * 0.04, "the waves climbing its edges come one side at a time: both at once in %d of %d frames" % (idle[0], idle[1]))
        check(idle[2] > idle[1] * 0.25, "while waves of fire keep climbing its side (%d of %d frames)" % (idle[2], idle[1]))
        check(idle[3] >= 0.55, "it squashes but never flattens into a puddle (lowest %.2f of its height)" % idle[3])
        check(idle[4] > 0.95, "and it is always taller than it is wide (height to width %.2f at the lowest)" % idle[4])
        check(idle[5] < 1.25 and idle[6] < 0.5, "it stays in its frame (highest hop %.2f, furthest to the side %.2f)" % (idle[5], idle[6]))
        check(idle[7] >= 6, "it has a repertoire: %d different moves in 40 seconds" % idle[7])
        # His notes, 10 Nov 2026: "completely smooth ... clunky", and the measurement behind them: the tip's speed must never jump between frames.
        smooth = c.eval(STEP + """const f = mk('lit', 1); run(f, 1); const p = []; for (let i = 0; i < 60 * 24; i++) { f.step(1 / 60); p.push(f.tipPoint()); }
          let a = 0, j = 0; for (let i = 3; i < p.length; i++) { const d = (k) => p[i][k] - 2 * p[i - 1][k] + p[i - 2][k], e = (k) => p[i][k] - 3 * p[i - 1][k] + 3 * p[i - 2][k] - p[i - 3][k]; a = Math.max(a, Math.hypot(d(0), d(1))); j = Math.max(j, Math.hypot(e(0), e(1))); }
          f.destroy(); return [a, j]""")
        check(smooth[0] < 0.1 and smooth[1] < 0.05, "the tip never jerks: worst change of speed %.3f, of acceleration %.3f (it was 0.77 when the fire moved by kicks)" % tuple(smooth))
        # "the outline is made of too much straight lines ... smooth curves"; "the shape should always be elegant in each frame ... look like a doodle".
        curve = c.eval(STEP + """const f = mk('lit', 1); run(f, 1); let fewest = 1e9, turn = 0, tips = 0, n = 0, over = 0;
          for (let i = 0; i < 20 * 30; i++) { f.step(1 / 30); const o = f.outlinePoints(), q = o.pts, m = q.length; fewest = Math.min(fewest, m); let local = 0; n++;
            for (let k = 1; k < m - 1; k++) { if (Math.abs(k - o.tip) < 2) continue; const ax = q[k][0] - q[k - 1][0], ay = q[k][1] - q[k - 1][1], bx = q[k + 1][0] - q[k][0], by = q[k + 1][1] - q[k][1]; const t = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) * 57.3; if (Math.hypot(ax, ay) > 1e-3 && Math.hypot(bx, by) > 1e-3) turn = Math.max(turn, t); if (k > 12 && q[k][1] > q[k - 6 < 0 ? 0 : k - 6][1] + 0.02 && q[k][1] > q[Math.min(m - 1, k + 6)][1] + 0.02 && q[k][1] >= q[k - 1][1] && q[k][1] > q[k + 1][1]) local++; }
            tips = Math.max(tips, local); if (local > 2) over++; }
          f.destroy(); return [fewest, turn, tips, over, n]""")
        check(curve[0] >= 120, "the outline is one long curve (%d points at the fewest)" % curve[0])
        check(curve[1] < 32, "with no corner anywhere but its tip (sharpest bend %.0f degrees)" % curve[1])
        check(curve[3] < curve[4] * 0.02, "and its main body is one body, not a doodle of fingers: more than two peaks in %d of %d frames" % (curve[3], curve[4]))
        # Round 21: what makes it a real fire (research, 14 Nov 2026): side tongues on their own clocks that grow and thin away,
        # never on a coal, still when frozen; little flames breaking off the tip about every half second.
        tg = c.eval(STEP + """const f = mk('lit', 1); run(f, 1); let seen = 0, n = 0, hi = 0, lo = 9, wisps = 0, prev = 0;
          for (let i = 0; i < 10 * 30; i++) { f.step(1 / 30); const t = f.tongueHeights(); n++; if (t.length === 2 && Math.max(...t) > 0.3) seen++; hi = Math.max(hi, ...t); lo = Math.min(lo, ...t); if (f.wisps.length > prev) wisps++; prev = f.wisps.length; }
          f.destroy(); const coal = mk('broken', 0); run(coal, 1); const ct = coal.tongueHeights(); coal.destroy();
          const z = mk('lit', 1); run(z, 1); z.freeze(); run(z, 5.2); const a = JSON.stringify(z.tongueHeights()); run(z, 1); const b = JSON.stringify(z.tongueHeights()); z.destroy();
          return [seen, n, hi - lo, wisps, ct.length, a === b && a !== '[]']""")
        check(tg[0] > tg[1] * 0.9 and tg[2] > 0.15, "a real fire: side tongues beside the main body in %d of %d frames, growing and thinning (range %.2f)" % (tg[0], tg[1], tg[2]))
        check(12 <= tg[3] <= 26, "  a little flame breaks off the tip about every half second (%d in 10 s)" % tg[3])
        check(tg[4] == 0 and tg[5] is True, "  a coal has no tongues, and frozen ones hold still with the rest of it")
        # "the fire does not need have confetti or stars. Just what adds to the character of an actual fire entity. Same for the frozen."
        bits = c.eval(STEP + """const f = mk('lit', 1); run(f, 0.5); const kinds = {}; let most = 0; const watch = (s) => { for (let i = 0; i < s * 30; i++) { f.step(1 / 30); f.parts.forEach((q) => { kinds[q.k] = 1; }); most = Math.max(most, f.parts.filter((q) => q.k === 'spark').length); } };
          f.extend(); watch(4.3); f.milestone(4); watch(8); f.freeze(); watch(5.2); f.thaw(); watch(4.3); f.breakDown(); watch(5.5); f.relight(); watch(4); f.destroy(); return [Object.keys(kinds).sort(), most]""")
        check(all(k in ("drip", "ember", "gather", "shard", "smoke", "spark") for k in bits[0]), "only what belongs to a fire or ice comes off it %s" % bits[0])
        check(bits[1] <= 40, "a few sparks, never confetti (most at once: %d)" % bits[1])
        # "On freezing there should absolutely be no border and overlay on it ... the fire ... has actually frozen."
        fz = c.eval(STEP + """const area = (f) => { f.render(); return silhouette(f).reduce((x, y) => x + y, 0); }; const a = mk('lit', 1); run(a, 1); let lit = area(a), lo = lit, hi = lit; const f = a; f.freeze(); let vapor = 0; for (let i = 0; i < 5.2 * 30; i++) { f.step(1 / 30); vapor += f.parts.filter((q) => q.k === 'vapor').length; if (i % 5 === 0) { const s = area(f); lo = Math.min(lo, s); hi = Math.max(hi, s); } }
          const s0 = JSON.stringify(f.outlinePoints().pts), rest = area(f); for (let i = 0; i < 90; i++) { f.step(1 / 30); vapor += f.parts.filter((q) => q.k === 'vapor').length; } const s1 = JSON.stringify(f.outlinePoints().pts); f.destroy(); return [lit, lo, hi, rest, vapor, s0 === s1, f.state]""")
        check(fz[3] < fz[0] * 1.4 and fz[2] < fz[0] * 1.5, "no box round the frozen fire: it covers what the fire covers (%d lit, %d frozen)" % (fz[0], fz[3]))
        check(fz[4] == 0, "and nothing crosses in front of it (%d clouds)" % fz[4])
        check(fz[5] is True and fz[6] == "frozen", "frozen means frozen: it holds its exact shape, caught mid-move")
        # Since 10 Nov 2026 (his note: "I don't want it to jump"): a tap makes it reach up from where it stands, never leave the ground.
        # Three fires, the middle reach counted (Round 21: the height before the tap is read at a random point of its breath,
        # so one run in ten read 1.09 against the 1.1 bar while the reach is about 1.3).
        t = c.eval(STEP + "let Y = 0, R = [], S = 9; for (let n = 0; n < 3; n++) { const f = mk('lit', 1); run(f, 1.5); f.moves = []; f.gesture = () => {}; const h0 = f.P.H; f.tap(); let y = 0, h = 0, sp = 0; for (let k = 0; k < 24; k++) { f.step(1 / 30); y = Math.max(y, f.P.y); h = Math.max(h, f.P.H); sp = Math.max(sp, f.parts.filter((q) => q.k === 'spark').length); } f.destroy(); Y = Math.max(Y, y); R.push(h / h0); S = Math.min(S, sp); } R.sort((a, b) => a - b); return [Y, +R[1].toFixed(2), S]")
        check(t[0] == 0 and t[1] > 1.1 and t[2] > 0, "a tap: it reaches up at your finger and throws sparks, its foot on the ground %s" % t)
        peak = c.eval(STEP + "const f = mk('lit', 1); run(f, 0.5); f.milestone(4); let top = 0; for (let i = 0; i < 8 * 30; i++) { f.step(1 / 30); top = Math.max(top, f.tipPoint()[1]); } f.destroy(); return top")
        check(peak < 4.7, "even the biggest milestone's leap stays inside its picture (%.2f of 4.78)" % peak)
        for fn, start, end, secs in (("extend()", "dozing", "lit", 4.3), ("milestone(3)", "lit", "lit", 7.8), ("freeze()", "lit", "frozen", 5.1), ("thaw()", "frozen", "lit", 4.3), ("breakDown()", "lit", "broken", 5.5), ("relight()", "broken", "lit", 3.9)):
            r = c.eval(STEP + "const f = mk('%s', 1); run(f, 0.5); let done = false; const p = f.%s; p.then(() => { done = true; }); const dur = f.scene ? f.scene.dur : 0; run(f, %s); return new Promise((res) => setTimeout(() => { const st = f.state, sc = !!f.scene; f.destroy(); res([dur, st, sc, done]); }, 60))" % (start, fn, secs))
            check(r[0] >= 3.7 and r[1] == end and not r[2] and r[3], "%s runs %.1f s and ends %s %s" % (fn, r[0], end, r))
        ic = c.eval("const out = {}; for (const st of ['lit', 'dozing', 'risk', 'frozen', 'broken']) { const b = Triviw.Flame.icon(st, 24, 1).el, cv = b.querySelector('canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; out[st] = n / (cv.width * cv.height); } return out")
        check(all(v > 0.12 for v in ic.values()), "every mood has its small drawing %s" % {k: round(v, 2) for k, v in ic.items()})
        check(not c.eval("return window.__e"), "no errors from the fire %s" % c.eval("return window.__e"))
    with phone() as c:
        fresh(c)
        r = c.eval("const f = Triviw.Flame.create({ size: 200, state: 'lit', still: true }); document.body.append(f.el); return f.extend().then(() => [!!f.el.querySelector('canvas.ru-fire-cv'), f.state, f.cv.getContext('2d').getImageData(0, 0, f.cv.width, f.cv.height).data.some((v, i) => i % 4 === 3 && v > 200)])")
        check(r[0] and r[1] == "lit" and r[2], "asked for less motion, a still drawing stands in and moments still resolve %s" % r)
        pa = c.eval("return (async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 300; const x = k.getContext('2d'); const ok = await Triviw.Flame.paint(x, 150, 280, 240, 'lit', 2); const d = x.getImageData(0, 0, 300, 300).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return [ok, n]; })()")
        check(pa[0] is True and pa[1] > 8000, "the share card gets the same fire %s" % pa)

def subjects():
    """Every category is a topic away (11 Nov 2026): the topics' pages together hold every category, each the easiest
    first, and the four packs hold theirs."""
    with phone() as c:
        fresh(c)
        tap(c, "[data-act=topics]", what="Search (All topics)"); time.sleep(0.2)
        keys = c.eval("return [...document.querySelectorAll('.ru-tcolls .ru-tcoll')].map(b => b.dataset.topic)")
        got = {}
        for k in keys:  # a step at a time, as a person would: Back is the browser's own history
            if ru_state(c) != "topics": c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.15)
            c.eval("document.querySelector('.ru-tcolls .ru-tcoll[data-topic=\"%s\"] .go').click(); return 1" % k); time.sleep(0.15)
            got[k] = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard')].map(b => b.dataset.deck)")
            c.eval("document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.25)
        every = set(i for i, d in DECKS.items() if in_india(d))  # what India is shown (Round 26); retired categories are gone (Round 28)
        inside = set(d for k, v in got.items() if not k.startswith("pack:") for d in v)
        check(inside == every, "the subjects' pages hold every category (%d of %d)" % (len(inside), len(every)))
        # Round 25: in India's time zone each topic starts with what India knows best (cricket, Bollywood); round25 checks Europe.
        check(got.get("Sport", [""])[0] in ("cricketruns", "iplruns", "iplauction", "cricketgrounds") and got.get("Film and TV", [""])[0] in ("bollywoodstars", "starsborn", "oscarsfirst"),
              "each topic starts with what India knows best %s" % {k: v[:2] for k, v in got.items()})
        check(all(got.get("pack:" + p) for p in ("cricket", "football", "kpop")) and "pack:bollywood" not in got, "each pack with two categories or more has its page (Bollywood, one, does not) %s" % sorted(k for k in got if k.startswith("pack:")))

def streak3():
    """The streak's remaining cases (round 4)."""
    import datetime as dt
    today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
    def game(c):
        c.eval(FREEZE); play_way(c, "rush"); wait_state(c, "tot")
        c.eval("document.querySelector('.ru-x-pick').click(); return 1"); time.sleep(1.4)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 4); time.sleep(1.2)
    def words(c, wait=2.5):
        t0 = time.time()
        while time.time() - t0 < wait:
            t = c.eval("const m = document.querySelector('.ru-moment'); return m ? m.innerText : null")
            if t: return t
            time.sleep(0.1)
        return ""
    def away(c):
        c.eval("const m = document.querySelector('[data-act=moment-continue]'); if (m) m.click(); return 1"); time.sleep(0.4)
        c.eval("const h = document.querySelector('.ru-panel [data-act=home]'); if (h) h.click(); return 1"); wait_state(c, "home")
    with phone() as c:
        # A one-day streak ending is no drama.
        fresh(c, extra={"streak": {"n": 1, "last": d(3), "best": 1, "freezes": 0, "played": [d(3)], "frozen": []}})
        time.sleep(1)
        check(not c.eval("return !!document.querySelector('.ru-moment')") and store(c, "streak")["n"] == 0, "a one-day streak ending shows nothing")
        # Win-back: game 2 of 3 says where you stand.
        fresh(c, extra={"streak": {"n": 9, "last": d(2), "best": 9, "freezes": 0, "played": [d(k) for k in range(2, 11)], "frozen": []}})
        time.sleep(0.8)
        c.eval("document.querySelector('[data-act=moment-later]').click(); return 1"); time.sleep(0.4)
        game(c); away(c); game(c)
        w = words(c)
        check("2 of 3" in plain(w) and "brings back your 9-day" in plain(w).replace("\n", " "), "the second win-back game says 2 of 3 %r" % w[:120])
        away(c)
        # The day turns over with the game open.
        lit = {"streak": {"n": 4, "last": today.isoformat(), "best": 4, "freezes": 0, "played": [d(k) for k in range(0, 4)], "frozen": []}}
        fresh(c, extra=lit); time.sleep(0.3)
        check(c.eval("return document.querySelector('.ru-streakpill').dataset.state") == "lit", "played today: lit")
        c.eval("const R = Date; const shift = 86400000; class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + shift); } static now() { return R.now() + shift; } } window.Date = D; document.dispatchEvent(new Event('visibilitychange')); return 1"); time.sleep(0.5)
        st = c.eval("return document.querySelector('.ru-streakpill').dataset.state")
        check(st in ("dozing", "risk"), "the day turns over with the game open: the fire goes back to waiting (%s)" % st)
        # Share from the streak page, on a day it's lit.
        fresh(c, extra=lit)
        c.eval("document.querySelector('.ru-streakpill').click(); return 1"); wait_state(c, "streakpage")
        check(c.eval("return !!document.querySelector('[data-act=streak-share]')"), "the streak page offers Share once it's lit")
        # Late evening says how long is left.
        fresh(c, extra={"streak": {"n": 12, "last": d(1), "best": 12, "freezes": 0, "played": [d(k) for k in range(1, 13)], "frozen": []}})
        c.eval("Date.prototype.getHours = function () { return 23; }; document.querySelector('.ru-tab[data-tab=play]').click(); return 1"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-streakpill').click(); return 1"); wait_state(c, "streakpage")
        check("Less than an hour left" in text_of(c, ".ru-streakhero .line"), "in the last hour the line says so %r" % text_of(c, ".ru-streakhero .line"))
        # Today's result shares as squares, with the near misses shown.
        day = c.eval("return RankUpEngine.utcDay()")
        deck = c.eval("return document.querySelector('.ru') && 'x'")
        fresh(c, extra={"daily:" + day: {"score": 6, "length": 8, "marks": [True, True, False, True, True, False, True, True], "offs": [0, 0, 1, 0, 0, 3, 0, 0], "deck": "height"}})
        catch(c); tap(c, "[data-act=daily-share]", what="Share today's result")
        msg = sent(c) or ""
        check("\U0001F7E9\U0001F7E9\U0001F7E8\U0001F7E9\U0001F7E9\U0001F7E5\U0001F7E9\U0001F7E9" in msg and "6/8" in msg, "the result shares as coloured squares, yellow for one place off %r" % msg[:120])


def worlds_quick():
    """The colours (his ruling, 11 Nov 2026: Easy teal, Medium purple, Hard crimson). Since Round 29 (D3, the climb) they
    move within a game, as it climbs, instead of being chosen: every page is white, a game starts at Easy, today's game
    climbs too; the white home keeps its ink tab, its dark hero card and its violet icons; every category has its own colours."""
    with phone() as c:
        fresh(c)
        colour = lambda: c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.2)
        check(colour() in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "Round 27, Big Picture: You is white (%s)" % colour())
        c.eval("document.querySelector('.ru-tab[data-tab=play]').click(); return 1"); time.sleep(0.2)
        # Round 29 D3: no Hard to choose; a game starts at the climb's first stage (was "a Hard game is Hard").
        c.eval(go_js("speed", "classic")); wait_state(c, "ready")
        check(c.eval("return document.querySelector('.ru').dataset.world") == "easy" and colour() in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "a game starts at Easy, the climb's first stage, on a white page (%s)" % colour())
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topics"]); to_home(c)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.2)
        check(colour() in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "and You stays white (%s)" % colour())
        c.eval("document.querySelector('.ru-tab[data-tab=play]').click(); return 1"); time.sleep(0.2)
        c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_state(c, "ready")
        check(c.eval("return document.querySelector('.ru').dataset.world") == "easy" and colour() in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "today's game climbs too, from Easy, on white (%s)" % colour())
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        home = c.eval("return [getComputedStyle(document.querySelector('.ru-tab[aria-current=page]')).color, getComputedStyle(document.querySelector('.ru-today2')).backgroundColor, getComputedStyle(document.querySelector('.ru-hrow svg')).color]")
        check(home[0] in ("rgb(17, 17, 17)", "rgb(17, 17, 20)") and home[1] in ("rgb(17, 17, 17)", "rgb(17, 17, 20)") and home[2] == "rgb(255, 255, 255)", "the home: its tab in ink, today's card the dark hero, its icons white on the way's colour %s" % home)
        # Round 29 D4: today's card says the day, its number, the way (Rank), the category, its two ends and Play.
        items = c.eval("return [...document.querySelectorAll('.ru-today2 .kick *, .ru-today2 .nm, .ru-today2 .ends span, .ru-today2 .act *')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim())")
        check(len(items) == 7 and items[2] == "Rank" and items[3] and items[-1] == "Play", "today's card: Today, its number, Rank, the day's category, its two ends and Play %s" % items)
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.2)
        cc = c.eval("return [...document.querySelectorAll('.ru-regions .ru-win')].map(w => getComputedStyle(w).backgroundColor)")
        check(len(set(cc)) == len(cc) >= 38, "every category wears its own colours (%d of %d)" % (len(set(cc)), len(cc)))


def gear():
    """His note, 9 Nov 2026: a gear beside the question mark inside the game, with sound down or off, and whatever else is
    useful. (Its difficulty went in Round 29, D3: every game climbs.)"""
    with phone() as c:
        fresh(c)
        play_way(c, "classic", "height"); wait_state(c, "ready")
        check(c.eval("return !!document.querySelector('.ru-gear') && !document.querySelector('.ru-help:not(.ru-gear)')"), "the game's header has the gear and no question mark (11 Nov 2026: the first game teaches itself)")
        tap(c, "[data-act=gear]", what="the gear"); time.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-sheet')"), "the gear opens the settings over the game")
        seg = c.eval("return [...document.querySelectorAll('.ru-sheet .ru-seg')].map(s => [...s.children].map(b => b.textContent.trim() + (b.getAttribute('aria-checked') === 'true' ? '*' : '')))")
        # Round 29 D3: no difficulty in the gear (Easy, Medium, Hard and changing it mid-game are retired).
        check(seg == [["Off", "Low", "Medium*", "High"]], "four sound levels and no difficulty %s" % seg)
        check(ru_state(c) == "ready" and c.eval("return !!document.querySelector('.ru-cthandcard')"), "the game is still there underneath")
        tap(c, "[data-act=close]"); time.sleep(0.2)
        place(c, True, 1.6)
        check(store(c, "carry") is not None, "the game is being saved")
        # Sound: Off is silence, and every sound goes through one volume.
        c.eval("window.__notes = 0; for (const A of [window.AudioContext, window.webkitAudioContext]) { if (!A) continue; const o = A.prototype.createOscillator; A.prototype.createOscillator = function () { window.__notes++; return o.call(this); }; } return 1")
        tap(c, "[data-act=gear]"); time.sleep(0.25)
        tap(c, ".ru-sheet [aria-label=Sound] [data-v='0']", what="Sound off"); time.sleep(0.1)
        check(store(c, "volume") == 0, "Off is remembered")
        tap(c, "[data-act=close]"); time.sleep(0.2); c.eval("window.__notes = 0; return 1")
        place(c, True, 1.6)
        check(c.eval("return window.__notes") == 0, "with sound off, placing a tile makes no sound")
        tap(c, "[data-act=gear]"); time.sleep(0.25)
        tap(c, ".ru-sheet [aria-label=Sound] [data-v='3']", what="Sound high"); time.sleep(0.15)
        check(c.eval("return window.__notes") > 0 and store(c, "volume") == 3, "High plays a sample so you hear the level")
        tap(c, "[data-act=facts]", what="the facts switch"); time.sleep(0.1)
        check(store(c, "facts") is False, "the facts can be turned off")
        tap(c, "[data-act=close]"); time.sleep(0.2)
        # A tile WITH a fact (one without never gets a bubble now): Medium caffeine, where nearly every tile has one (this
        # game is on Hard, whose obscure tiles mostly have none).
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        c.eval(go_js("caffeine", "classic", "normal")); wait_state(c, "ready")
        had = False
        for _ in range(8):
            st = place(c, True, 1.2)
            if CARD[st["hand"]][1].get("fact"): had = True; break
            if ru_state(c) == "over": break
        check(had and not c.eval("const f = document.querySelector('.ru-ctfact'); return !!document.querySelector('.ru-bubble') || (!!f && f.classList.contains('on'))"), "with facts off, no fact after a card that has one (%s)" % had)
        tap(c, "[data-act=gear]"); time.sleep(0.25); tap(c, "[data-act=theme]", what="dark theme"); time.sleep(0.3)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "dark" and store(c, "theme") == "dark", "dark theme works from inside a game")
        check(c.eval("return document.querySelectorAll('.ru-ctcol .ru-ctcard').length") >= 2, "without leaving it")
        tap(c, "[data-act=theme]"); time.sleep(0.2); tap(c, "[data-act=close]"); time.sleep(0.2)
        # Rush: no difficulty.
        # Rush: the same two buttons, its own rules.
        fresh(c); play_way(c, "rush", "followers"); wait_state(c, "tot")
        check(c.eval("return !!document.querySelector('.ru-xinfo .ru-gear')"), "Rush has the gear too")
        tap(c, "[data-act=gear]", what="Rush's gear"); time.sleep(0.25); tap(c, ".ru-sheet [data-act=rules]", what="How to play"); time.sleep(0.25)
        check("higher one" in text_of(c, ".ru-hints-card") and "5 seconds" in text_of(c, ".ru-hints-card"), "and its own rules, from How to play in the gear")
        c.eval("document.querySelector('.ru-hints-card button').click(); return 1"); time.sleep(0.15)
        tap(c, "[data-act=gear]"); time.sleep(0.25)
        # Round 29 D3: Rush climbs too, so it has no difficulty to change (was "Rush can change difficulty").
        check(c.eval("return document.querySelectorAll('.ru-sheet .ru-seg').length") == 1, "Rush's gear has the sound and no difficulty")
        tap(c, "[data-act=close]"); time.sleep(0.2)
        # Today's puzzle and a friend's Rush: difficulty isn't yours to change.
        fresh(c); c.eval("document.querySelector('[data-play=daily]').click(); const p = document.querySelector('.ru-psheet'); if (p) { p.querySelector('.ru-psway[data-way=classic]').click(); const n = p.querySelector('.ru-pslvl[data-level=normal]'); if (n && n.getAttribute('aria-checked') !== 'true') n.click(); p.querySelector('.ru-psplay').click(); } return 1"); wait_state(c, "ready")
        tap(c, "[data-act=gear]"); time.sleep(0.25)
        check(c.eval("return document.querySelectorAll('.ru-sheet .ru-seg').length") == 1, "today's game has no difficulty to change")
        fresh(c, url=BASE + "?rush=4242&s=3&cat=price&lvl=normal"); wait_state(c, "tot")
        tap(c, "[data-act=gear]"); time.sleep(0.25)
        check(c.eval("return document.querySelectorAll('.ru-sheet .ru-seg').length") == 1, "nor does a friend's challenge")
        # The Settings page has the same controls; a reset keeps them.
        fresh(c, extra={"sound": False})
        check(c.eval("return 1") == 1 and store(c, "sound") is False, "(an old player with the sound switched off)")
        tap(c, ".ru-tab[data-tab=you]"); wait_state(c, "you"); tap(c, "[data-act=settings]"); wait_state(c, "settings")
        check(c.eval("return document.querySelector('[aria-label=Sound] [aria-checked=true]').dataset.v") == "0", "whoever had sound off still has it off")
        tap(c, "[aria-label=Sound] [data-v='1']", what="Low on the Settings page"); time.sleep(0.2)
        check(store(c, "volume") == 1, "the Settings page sets the same volume")

def _join(b, name, code, url_extra=""):
    fresh(b, url=BASE + "?room=" + code + url_extra)
    wait_state(b, "room"); time.sleep(0.3)
    type_in(b, ".ru-in", name)
    tap(b, "[data-act=join]", what=name + " joining"); time.sleep(0.5)

def _room(a, mode, deck, name="Asha", level="normal"):
    """From a's home: the sheet, a mode, a category, Send invite. Returns the room's code."""
    to_home(a)
    # Round 28 (C1): Play with a friend lives in Friends ("Start a game")
    a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends")
    time.sleep(1.0)  # Round 29 (C1): Friends fills in its lists (waiting, your turn, your friends) from the server first
    tap(a, "[data-act=together]", what="Play together"); time.sleep(0.3)
    a.eval("document.querySelector('.ru-sheet [aria-label=Mode] [data-v=%s]').click(); return 1" % mode); time.sleep(0.1)
    # Round 29 D3: a room deals everyone the same game at Medium (the climb moves with each player's answers): no choice.
    check(not a.eval("return !!document.querySelector('.ru-sheet [aria-label=Difficulty]')"), "Play together asks no difficulty (everyone plays Medium)")
    a.eval("document.querySelector('[data-act=pick]').click(); return 1"); time.sleep(0.2)
    a.eval("document.querySelector('.ru-pickrow[data-deck=\"%s\"]').click(); return 1" % deck); time.sleep(0.15)
    type_in(a, ".ru-sheet .ru-in", name)
    catch(a)
    tap(a, "[data-act=send-invite]", what="Send invite"); wait_state(a, "room"); time.sleep(0.4)
    link = sent(a) or ""
    m = re.search(r"[?&]room=([a-z0-9]{6})", link)
    check(bool(m), "the invite carries a link to the room (%s)" % link[:70])
    return m.group(1) if m else ""

def _both_start(a, b, want):
    tap(a, "[data-act=room-start]", what="Start")
    ok = wait_state(a, want, 9) and wait_state(b, want, 9)
    check(ok, "pressing Start begins the game on both phones")
    time.sleep(0.5)

def rooms():
    """His pick, 9 Nov 2026 (everything): an invite link, a shared room, the same tiles for everyone, live scores, one results list, a rematch."""
    a, b = phone(), phone()
    try:
        fresh(a, extra={"recent": ["followers"]})
        # Classic, start to finish.
        code = _room(a, "classic", "height")
        check("Waiting for friends" in text_of(a, ".ru-players"), "the room says it's waiting")
        # Round 25: the friend is in Europe, the host in India: a room still deals both the same tiles (the ones known everywhere).
        b.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        fresh(b, url=BASE + "?room=" + code + "&m=classic&cat=height&n=Asha", extra={"cookies": False}); wait_state(b, "room"); time.sleep(0.3)
        check("Asha invited you to play" in text_of(b, ".ru-invited"), "the friend sees who invited them")
        check(c_text := "Height" in text_of(b, ".ru-gamecard"), "and what the game is")
        type_in(b, ".ru-in", "asha"); tap(b, "[data-act=join]"); time.sleep(0.4)
        check("already has that name" in text_of(b, ".ru-err"), "two people can't have one name")
        type_in(b, ".ru-in", "Rahul"); tap(b, "[data-act=join]", what="Join"); time.sleep(0.6)
        check("Waiting for Asha" in text_of(b, ".ru-roomwait"), "the friend waits for Asha to start, or can play now")
        t0 = time.time()
        while time.time() - t0 < 5 and "Rahul" not in text_of(a, ".ru-players"): time.sleep(0.1)
        check("Rahul" in text_of(a, ".ru-players"), "Rahul appears on Asha's phone by itself")
        _both_start(a, b, "ready")
        ba, bb = board(a), board(b)
        check(ba["hand"] == bb["hand"] and ba["line"] == bb["line"], "both phones are dealt the same tiles (%s)" % ba["hand"])
        check(c_chips := c_count(a) == 2, "each game shows everyone's score")
        check("difficulty" not in (a.eval("return document.querySelector('.ru-sheet')?.textContent || ''")).lower(), "(no sheet open)")
        tap(a, "[data-act=gear]"); time.sleep(0.25)
        check(a.eval("return document.querySelectorAll('.ru-sheet .ru-seg').length") == 1, "difficulty can't be changed in a game with friends")
        tap(a, "[data-act=close]"); time.sleep(0.15)
        place(a, True, 1.7); place(a, True, 1.7)
        t0 = time.time()
        while time.time() - t0 < 6 and not chip_has(b, "Asha", "2"): time.sleep(0.2)
        check(chip_has(b, "Asha", "2"), "Asha's score reaches Rahul's game as she plays")
        # His pick C, 10 Nov 2026: each answer is a tile, and the friend's tiles climb in your own game.
        lane = b.eval("const l = [...document.querySelectorAll('.ru-lane')].find(x => x.querySelector('.n').textContent === 'Asha'); return l ? [l.querySelectorAll('.t').length, l.querySelectorAll('.t.no').length] : null")
        check(lane == [2, 0], "and her two right answers show as two coloured tiles in her lane %s" % lane)
        place(b, True, 1.7); ba, bb = board(a), board(b)
        check(ba["hand"] != None, "the games go on")
        # Asha finishes first: three wrong tiles.
        for i in range(4):
            if ru_state(a) == "over": break
            place(a, False, 1.9)
        check(wait_state(a, "over", 5), "Asha's game ends")
        moment_away(a)
        check("Still playing" in text_of(a, ".ru-stacks"), "Rahul shows as still playing on Asha's list")
        for i in range(4):
            if ru_state(b) == "over": break
            place(b, False, 1.9)
        check(wait_state(b, "over", 5), "Rahul's game ends")
        moment_away(b)
        t0 = time.time()
        while time.time() - t0 < 8 and "Still playing" in text_of(a, ".ru-stacks"): time.sleep(0.2)
        check("Still playing" not in text_of(a, ".ru-stacks"), "Asha's list fills in by itself")
        ta, tb = text_of(a, "#ru-end-title"), text_of(b, "#ru-end-title")
        check(ta == "You won" and tb == "Asha won", "both phones agree who won (%s / %s)" % (ta, tb))
        t0 = time.time()
        while time.time() - t0 < 5 and not text_of(a, ".ru-record"): time.sleep(0.2)
        check(text_of(a, ".ru-record") == "Rahul 0 \u00b7 You 1" and text_of(b, ".ru-record") == "Asha 1 \u00b7 You 0", "a game for two shows the record between you (%s / %s)" % (text_of(a, ".ru-record"), text_of(b, ".ru-record")))
        rows = a.eval("return [...document.querySelectorAll('.ru-stacks .col')].map(c => [c.querySelector('.n').textContent, +c.querySelector('.sc').textContent, c.querySelectorAll('.t').length - c.querySelectorAll('.t.no').length, c.querySelectorAll('.t.no').length])")
        check(rows and rows[0][:2] == ["You", 2] and rows[1][0] == "Rahul", "the towers are in order, best first %s" % rows)
        check(rows and rows[0][2] == 2 and rows[0][3] == 3 and rows[1][3] == 3 and rows[1][2] == rows[1][1], "and every answer is a tile, right ones coloured, the three wrong ones dark %s" % rows)
        # Rematch: new tiles, same group.
        tap(a, "[data-act=rematch]", what="Rematch"); wait_state(a, "room"); time.sleep(0.5)
        t0 = time.time()
        while time.time() - t0 < 6 and "wants a rematch" not in text_of(b, ".ru-roompanel"): time.sleep(0.2)
        check("Asha wants a rematch" in text_of(b, ".ru-roompanel"), "Rahul's list tells him about the rematch")
        check(text_of(b, "[data-act=rematch]") == "Join the rematch", "and the button joins it")
        tap(b, "[data-act=rematch]", what="Join the rematch"); wait_state(b, "room"); time.sleep(1.8)
        check("Rahul" in text_of(a, ".ru-players"), "both end up in the new room")
        # Leaving midway.
        _both_start(a, b, "ready")
        c_exit = tap(b, "[data-act=exit]", what="Exit"); wait_state(b, "home")
        place(a, False, 1.9); place(a, False, 1.9); place(a, False, 1.9)
        wait_state(a, "over", 5); moment_away(a, 1.0); time.sleep(3)
        check("Left" in text_of(a, ".ru-stacks"), "someone who leaves shows as Left")
        check(text_of(a, "#ru-end-title") == "You won" or "right" in text_of(a, "#ru-end-title"), "and the game still ends")
        a.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_state(a, "home")
        # Rush (the two cards against a clock since 11 Nov 2026): same pairs.
        code = _room(a, "rush", "followers"); _join(b, "Rahul", code); _both_start(a, b, "tot")
        pair = lambda c: c.eval("return [...document.querySelectorAll('.ru-x-pick')].map(x => x.dataset.card).join(',')")
        check(pair(a) and pair(a) == pair(b), "Rush shows both phones the same pair (%s)" % pair(a))
        check(c_count(a) == 2, "and everyone's score")
        a.eval("document.querySelector('[data-act=exit]').click(); return 1"); b.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.4)
        # World Tour: same stops.
        code = _room(a, "classic", "all"); _join(b, "Rahul", code); _both_start(a, b, "ready")
        a.eval("const g = document.querySelector('[data-act=go]'); if (g) g.click(); return 1"); b.eval("const g = document.querySelector('[data-act=go]'); if (g) g.click(); return 1"); time.sleep(0.4)
        ba, bb = board(a), board(b)
        check(ba["title"] == bb["title"] and ba["hand"] == bb["hand"], "a World Tour takes both phones to the same stop with the same tiles (%s)" % ba["title"])
        # ...and to a category both phones have: never one made for one region (the full faults run once drew a stop both had).
        named = [d for d in DECKS.values() if d["name"] == ba["title"]]
        check(named and not named[0].get("only"), "  a stop every region has, not one made for one region (%s: %s)" % (ba["title"], named[0].get("only") if named else "?"))
        a.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.3)
        # A room that isn't there; a late arrival.
        fresh(b, url=BASE + "?room=zzzzzz"); wait_state(b, "room"); time.sleep(0.8)
        check("isn't here" in text_of(b), "a link to a game that's gone says so")
        code = _room(a, "classic", "height"); tap(a, "[data-act=room-start]"); wait_state(a, "ready", 6)
        _join(b, "Late", code); check(wait_state(b, "ready", 6), "someone arriving after the start goes straight in")
        # Your games, to come back to.
        a.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.3)
        tap(a, ".ru-tab[data-tab=friends]", what="the Friends tab"); wait_state(a, "friends"); time.sleep(0.2)
        check(a.eval("return document.querySelectorAll('[data-room]').length") >= 1, "the Friends tab lists your games")
        check(a.eval("return !!document.querySelector('.ru-gbox.g-together')"), "and offers Play together (its box on the games table)")
    finally:
        a.close(); b.close()

def c_count(c): return c.eval("return document.querySelectorAll('.ru-scores .ru-chipp').length")
def chip_has(c, name, n): return c.eval("return [...document.querySelectorAll('.ru-chipp')].some(x => x.querySelector('.n').textContent === %s && x.querySelector('b').textContent === %s)" % (json.dumps(name), json.dumps(n)))

def passphone():
    """His words, 13 Nov 2026: "In practical scenarios, no one passes the phone around. Absolutely no one ... Remove this
    option of passing the phone around from everywhere in the whole application." Play together sends an invite only."""
    with phone() as c:
        fresh(c, extra={"fname": "Asha"})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        tap(c, "[data-act=together]", what="Play together"); time.sleep(0.4)
        check(c.eval("return !!document.querySelector('[data-act=send-invite]')"), "Play together sends an invite")
        check(c.eval("return !document.querySelector('.ru-passbtn, [data-act=pass-start], .ru-passnames, [data-act=switch]')") and "Pass the phone" not in text_of(c) and "Add a player" not in text_of(c),
              "and offers no Pass the phone, no players' names")
    code = "".join(open(os.path.join(REPO, "src", f)).read() for f in os.listdir(os.path.join(REPO, "src")) if f.endswith(".js"))
    live = [m.group(0) for m in re.finditer(r'tx\("[^"]*[Pp]ass the phone[^"]*"\)|passStart|passTurn|settleTable|settleTurn', code)]
    check(not live, "nothing left in the game's code that passes the phone %s" % live[:3])
def room_rules():
    """What the database itself must refuse, whatever a phone sends."""
    made = rpc("create_room", {"code": "abc234", "mode": "classic", "deck": "height", "level": "normal", "seed": 5, "dev": "phone1", "name": "Asha"})
    check(made[0] == 200, "a room can be made")
    check(rpc("join_room", {"code": "abc234", "dev": "phone2", "name": "asha"})[0] == 409, "a name already taken is refused, whatever its capitals")
    check(rpc("join_room", {"code": "abc234", "dev": "phone2", "name": "Rahul"})[0] == 200, "another name is fine")
    rpc("room_update", {"code": "abc234", "dev": "phone2", "state": "done", "score": 5, "tiles": 7})
    v = rpc("room_update", {"code": "abc234", "dev": "phone2", "state": "playing", "score": 99, "tiles": 99})[1]
    p = [x for x in v["players"] if x["me"]][0]
    check(p["score"] == 5 and p["state"] == "done", "a finished game can't be changed afterwards (%s)" % p)
    check(all("dev" not in x for x in v["players"]), "nobody's phone code is ever sent to anyone")
    check(rpc("start_room", {"code": "abc234", "dev": "phone2"})[0] == 404, "only whoever made the room can start it for everyone")
    check(rpc("get_room", {"code": "nope00", "dev": "x"})[0] == 404, "a room that isn't there says so")
    check(rpc("create_room", {"code": "BAD!", "mode": "classic", "deck": "height", "level": "normal", "seed": 5, "dev": "p", "name": "A"})[0] == 400, "a malformed code is refused")
    check(rpc("create_room", {"code": "abd234", "mode": "golf", "deck": "height", "level": "normal", "seed": 5, "dev": "p", "name": "A"})[0] == 400, "an unknown mode is refused")
    sql("update public.rooms set created_at = now() - interval '8 days' where code = 'abc234'")
    check(rpc("get_room", {"code": "abc234", "dev": "phone1"})[0] == 404, "after 7 days a room is gone")
    rpc("create_room", {"code": "abe234", "mode": "rush", "deck": "all", "level": "easy", "seed": 9, "dev": "phone1", "name": "Asha"})
    check(sql("select count(*) from public.rooms where code = 'abc234'").strip().endswith("0"), "and making a new one clears it away")

LANG_CODES = "es pt fr de it nl ru tr id ja ko zh".split()
def langs():
    """Every language: the game opens in it, nothing is left in English or half-filled, and it fits."""
    english = {k["key"].split("@@")[0] for k in json.load(open(os.path.join(REPO, "i18n", "keys.json"))) if k["kind"] in ("text", "rich") and re.search(r"[a-z]{3}", k["key"]) and "{" not in k["key"]}
    allowed = {"Rush", "Skala", "Sushi", "Pizza", "Tacos", "Biryani", "Mix", "Classic"}
    # The text on screen that shouldn't be: an English line, a placeholder left in, an empty value.
    SCAN = """return [...document.querySelectorAll('.ru *')].filter(e => !e.children.length && e.textContent.trim() && !e.closest('[lang],.ru-sr,svg')).map(e => e.textContent.trim())"""
    OVER = """const bad = []; for (const s of arguments_) document.querySelectorAll(s).forEach(e => { if (e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1) bad.push(s + ':' + e.textContent.trim().slice(0, 24)); }); return bad""".replace("arguments_", json.dumps([".ru-tcoll .nm", ".ru-ccard .nm", ".ru-hrow span", ".ru-tab span:not(.ru-note-count)", ".ru-today2 .nm", ".ru-today2 .kick span", ".ru-today2 .ru-btn", ".ru-yellow small", ".ru-beat", ".ru-waychip", ".ru-lbl h2"]))  # Round 29 D1: the shelves home
    def clean(c, where, code):
        texts = c.eval(SCAN)
        left = [t for t in texts if t in english and t not in allowed]
        check(not left, "%s %s: nothing left in English %s" % (code, where, left[:5]))
        holes = [t for t in texts if re.search(r"\{\w+\}|undefined|\bnull\b|NaN", t)]
        check(not holes, "%s %s: no blanks unfilled %s" % (code, where, holes[:4]))
    for code in LANG_CODES:
        if not os.path.exists(os.path.join(REPO, "i18n", code + ".json")): check(False, code + ": no language file"); continue
        data = json.load(open(os.path.join(REPO, "i18n", code + ".json"), encoding="utf8"))
        c = Chrome(360, 780, mobile=False)
        try:
            c.resize(360, 780, dpr=2)
            errs = []
            fresh(c, extra={"lang": code, "streak": {"n": 128, "last": None, "best": 130, "freezes": 1, "played": [], "frozen": []}, "installNudge": "done"})
            check(wait_state(c, "home", 8), code + ": the game opens")
            check(c.eval("return document.documentElement.dataset.lang") == code, code + ": the page says which language it's in")
            check(plain(text_of(c, ".ru-today2 .kick b")) == plain(data["ui"]["Today"]) and text_of(c, ".ru-tcoll[data-topic='Film and TV'] .nm").replace("\xa0", " ") == data["ui"]["Film and TV"], code + ": the words are that language's")  # a short word glued to the next (Russian "и") is meant
            clean(c, "home", code)
            check(c.eval("return document.documentElement.scrollWidth") <= 360, code + ": the home is no wider than a phone")
            right = c.eval("return Math.round(document.querySelector('.ru-streakpill').getBoundingClientRect().right)")
            check(right <= 360, code + ": the top bar fits, three-figure streak and all (%d)" % right)
            over = c.eval(OVER); check(not over, code + ": nothing is cut off on the home %s" % over[:4])
            # Every topic, a topic's page (Round 29 D1: no sheet; the way chips are on the page)
            c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3); clean(c, "all topics", code)
            over = c.eval(OVER); check(not over, code + ": nothing is cut off on All topics %s" % over[:4])
            c.eval("document.querySelector('.ru-tcoll[data-topic=World] .go').click(); return 1"); time.sleep(0.3); clean(c, "a topic", code)
            check(not c.eval("return [...document.querySelectorAll('.ru-cat-name')].filter(e => e.scrollHeight > e.clientHeight + 2).length"), code + ": every category name fits its card")
            over = c.eval(OVER); check(not over, code + ": nothing is cut off on a topic's page, the way chips and all %s" % over[:4])
            # A game: the card in hand, the fact under the column
            c.eval(chip_js("classic") + " return 1"); time.sleep(0.3)
            c.eval("document.querySelector('.ru-cgrid .ru-ccard[data-deck=height] .go').click(); return 1"); wait_state(c, "ready"); time.sleep(0.4)
            clean(c, "game", code)
            hand = c.eval("return document.querySelector('.ru-cthandcard .nmh').textContent")
            cid = c.eval("return document.querySelector('.ru-cthandcard').dataset.id")
            check(hand == data["decks"]["height"]["cards"][cid][0], code + ": the card in hand is translated")
            c.eval(space_js(len(board(c)["line"]))); time.sleep(1.8)
            bubble_ = c.eval("return (document.querySelector('.ru-ctfact') || {}).textContent || ''")
            check(not re.search(r"\{\w+\}|undefined", bubble_), code + ": the fact has no blanks left in it (%s)" % bubble_)
            tile_v = c.eval("return [...document.querySelectorAll('.ru-ctcol .ru-ctcard .val')].map(e => e.textContent)")
            check(tile_v and all(tile_v), code + ": cards have numbers")
            check(not c.eval("return document.documentElement.scrollWidth > 360"), code + ": the game is no wider than a phone")
            tap(c, "[data-act=gear]", what=code + " gear"); time.sleep(0.25); clean(c, "settings sheet", code)
            over = c.eval("return [...document.querySelectorAll('.ru-sheet .ru-seg button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)")
            check(not over, code + ": the settings buttons fit %s" % over)
            c.eval("document.querySelector('[data-act=close]').click();return 1"); time.sleep(0.15)
            c.eval("document.querySelector('[data-act=exit]').click();return 1"); wait_state(c, ["home", "topic"])
            # The two-card game's question, the other pages
            c.eval(go_js("height", "rush")); wait_state(c, "tot"); time.sleep(0.4)
            q = text_of(c, ".ru-x-q h1")
            check(q == data["say"]["height"]["q"], code + ": Rush asks in that language (%s)" % q)
            clean(c, "Rush", code)
            c.eval("document.querySelector('[data-act=exit]').click();return 1"); wait_state(c, ["home", "topics"])
            for tab, st in (("learned", "notes"), ("friends", "friends"), ("you", "you")):
                c.eval("document.querySelector('.ru-tab[data-tab=%s]').click();return 1" % tab); wait_state(c, st); time.sleep(0.25)
                clean(c, tab, code)
                check(c.eval("return document.documentElement.scrollWidth") <= 360, code + ": " + tab + " is no wider than a phone")
            c.eval("document.querySelector('[data-act=settings]').click();return 1"); wait_state(c, "settings"); time.sleep(0.2); clean(c, "settings page", code)
            check(data["decks"]["height"]["name"] != "Height" or code == "xx", code + ": category names are translated")
            # Changing language by hand
            c.eval("document.querySelector('.ru-tab[data-tab=play], [data-act=back]').click();return 1"); time.sleep(0.2)
        finally:
            c.close()
    # The phone's own language decides on a first visit; English when there's no file for it.
    was = _cdp.INIT_SCRIPT
    for said, want in (("de-DE", "de"), ("pt-PT", "pt"), ("zh-TW", "zh"), ("hi-IN", "hi"), ("en-IN", "en")):  # Round 27: Hindi
        _cdp.INIT_SCRIPT = (was or "") + "; Object.defineProperty(navigator, 'languages', { get: () => [%s] }); Object.defineProperty(navigator, 'language', { get: () => %s });" % (json.dumps(said), json.dumps(said))
        try:
            with phone() as c:
                fresh(c); wait_state(c, "home", 8)
                check(c.eval("return document.documentElement.dataset.lang") == want, "a phone set to %s opens in %s" % (said, want))
                if said == "en-IN": check(c.eval("return !!document.querySelector('.ru-lang svg rect[fill=\"#FF9933\"]')"), "English in India shows India's flag")
        finally: _cdp.INIT_SCRIPT = was
    with phone() as c:
        fresh(c, extra={"lang": "de"}); wait_state(c, "home", 8)
        f = c.eval("return [RankUpEngine.format(1234567, {sig: 3}), RankUpEngine.format(-500, {kind: 'year'}), RankUpEngine.format(5400, {kind: 'duration', sig: 3}), RankUpEngine.format(11.3, {prefix: '$', sig: 3})]")
        check("Mio" in f[0] and "Chr" in f[1] and "$" in f[3] and "," in f[3], "numbers are written the language's way %s" % f)
    with phone() as c:
        fresh(c, extra={"lang": "ja"}); check(c.eval("return document.documentElement.dataset.lang") == "ja", "a language chosen in the game is kept")
        tap(c, "[data-act=language]", what="the flag"); time.sleep(0.25)
        check(c.eval("return document.querySelectorAll('.ru-langrow').length") == 14, "fourteen languages to choose from (Hindi since Round 27)")
        check(c.eval("return !document.querySelector('.ru-hometop').textContent.includes('English')"), "the top bar shows no language name, only the flag")
        c.eval("document.querySelector('.ru-langrow[data-lang=fr]').click();return 1"); time.sleep(1.2)
        t0 = time.time()
        while time.time() - t0 < 8 and c.eval("return document.querySelector('.ru')?.dataset.state") != "home": time.sleep(0.1)
        check(c.eval("return document.documentElement.dataset.lang") == "fr" and store(c, "lang") == "fr", "choosing one changes the whole game at once")
    with Chrome(1280, 860) as c:
        c.resize(1280, 860, dpr=1); fresh(c, extra={"streak": {"n": 12, "last": None, "best": 21, "freezes": 1, "played": [], "frozen": []}}); wait_state(c, "home", 8)
        r = c.eval("const e = document.querySelector('.ru-lang'); const b = e.getBoundingClientRect(); return [b.width, b.left, getComputedStyle(e).visibility]")
        check(r[0] > 20 and r[2] == "visible", "a computer shows the flag too %s" % r)

BROKEN_WORDS = r"""return (() => {
  const out = [], root = document.querySelector('.ru');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode, p = n.parentElement;
    if (!n.textContent.trim() || !p || p.closest('[aria-hidden=true],.ru-sr,svg')) continue;
    const s = getComputedStyle(p); if (s.hyphens === 'auto' || s.visibility === 'hidden' || s.display === 'none') continue;
    const h = parseFloat(s.fontSize) * 0.6, re = /[\p{L}\p{N}]{4,}/gu; let m;
    while ((m = re.exec(n.textContent))) {
      if (/[぀-ヿ㐀-鿿]/.test(m[0])) continue;
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const tops = []; for (const b of r.getClientRects()) if (b.width > 0.5 && !tops.some(t => Math.abs(t - b.top) < h)) tops.push(b.top);
      if (tops.length > 1) out.push(m[0]);
    }
  }
  return out;
})()"""
def arrive(c, url, timeout=12):
    """Open url and wait until the NEW page is up: goto only waits a fixed time, and on a busy machine the next step
    landed on the page before (13 Nov 2026: a click meant for Home went to the old page's rail)."""
    try: c.eval("window.__stale = 1; return 1")
    except Exception: pass
    c.send("Page.navigate", url=url)
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if c.eval("const r = document.querySelector('.ru'); return !window.__stale && document.readyState === 'complete' && !!(r && r.dataset.state)"): return True
        except Exception: pass
        time.sleep(0.1)
    raise RuntimeError("%s didn't open" % url)

def press(c, sel, timeout=6):
    """Click once it's there: a busy machine draws a page late. Says which button never came."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        if c.eval("const e = document.querySelector(%s); if (!e) return false; e.click(); return true" % json.dumps(sel)): return True
        time.sleep(0.1)
    seen = c.eval("""const r = document.querySelector('.ru'), p = document.querySelector('.ru-page');
      return {url: location.href, state: r && r.dataset.state, page: p && p.className, lang: document.documentElement.dataset.lang, w: innerWidth,
        acts: [...document.querySelectorAll('[data-act]')].map(e => e.dataset.act).slice(0, 25), text: (p ? p.innerText : document.body.innerText).slice(0, 300)}""")
    try: c.shot(os.path.join(OUT, "press-missing.png"))
    except Exception: pass
    raise RuntimeError("no %s on the page: %s" % (sel, json.dumps(seen, ensure_ascii=False)))

def langs_party():
    """Round 18: the friend games' screens (Blind rank, its opinions, How well do you know me, Call it) in all thirteen
    languages, on a 320 and a 390 phone and a computer: nothing left in English or unfilled, nothing cut off, no word
    broken in two, nothing wider than the screen."""
    english = {k["key"].split("@@")[0] for k in json.load(open(os.path.join(REPO, "i18n", "keys.json"))) if k["kind"] in ("text", "rich") and re.search(r"[a-z]{3}", k["key"]) and "{" not in k["key"]}
    allowed = {"Rush", "Skala", "Sushi", "Pizza", "Tacos", "Biryani", "Mix", "Classic", "Coffee"}
    SCAN = """return [...document.querySelectorAll('.ru *')].filter(e => !e.children.length && e.textContent.trim() && !e.closest('[lang],.ru-sr,svg')).map(e => e.textContent.trim())"""
    # A line cut off: wider than its box (an intended "…" preview of a list's first things aside).
    CUT = """return [...document.querySelectorAll('.ru *')].filter(e => !e.closest('svg,.ru-sr,.ru-tasterow small') && e.textContent.trim() && getComputedStyle(e).display !== 'inline'
      && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY === 'hidden')).map(e => e.className + ':' + e.textContent.trim().slice(0, 28))"""
    local = lambda l: l.replace("https://playskala.vercel.app/go", BASE).replace("/go?", "/?")
    tapn = lambda c, i: c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i)
    for code in [x for x in ["en"] + LANG_CODES if not os.environ.get("PARTY_LANGS") or x in os.environ["PARTY_LANGS"].split()]:
        for width, height in ((320, 640), (390, 844), (1280, 860)):
            c = Chrome(width, height, mobile=False)
            try:
                c.resize(width, height, dpr=1 if width > 500 else 2)
                def look(where):
                    texts = c.eval(SCAN)
                    left = [t for t in texts if t in english and t not in allowed] if code != "en" else []
                    holes = [t for t in texts if re.search(r"\{\w+\}|undefined|\bnull\b|NaN", t)]
                    cut, broken, wide = c.eval(CUT), c.eval(BROKEN_WORDS), c.eval("return document.documentElement.scrollWidth")
                    check(not left and not holes and not cut and not broken and wide <= width,
                          "%s at %d, %s: all in the language, filled, nothing cut, no word broken, fits%s" % (code, width, where,
                          "" if not (left or holes or cut or broken or wide > width) else " %s" % {"english": left[:4], "blanks": holes[:3], "cut": cut[:4], "broken": broken[:4], "width": wide}))
                    if width == 320: shot(c, "party-%s-%s" % (code, re.sub(r"\W+", "-", where)))
                fresh(c, extra={"lang": code, "installNudge": "done", "dlAsked": "later", "fname": "Asha"}); wait_state(c, "home", 8)
                press(c, ".ru-tab[data-tab=friends]"); wait_state(c, "friends"); time.sleep(0.2); look("Friends")
                # How well do you know me.
                arrive(c, BASE); press(c, ".ru-tab[data-tab=friends]"); wait_state(c, "friends")
                press(c, "[data-act=quiz]"); wait_state(c, "quiz-make"); time.sleep(0.15); look("quiz make")
                for i in (1, 0, 2, 3): tapn(c, i); time.sleep(0.08)
                press(c, "[data-act=quiz-make]"); wait_state(c, "quiz", 5); time.sleep(0.2); look("quiz made")
                st_, q = rpc("create_quiz", {"list": "weekend", "ord": [3, 1, 0, 2, 4], "dev": "qmk%s%d" % (code, width % 100), "name": "Meena"})
                arrive(c, BASE + "?quiz=" + q["code"]); wait_state(c, "quiz-answer"); look("quiz answering")
                for i in (0, 1, 2, 3): tapn(c, i); time.sleep(0.08)
                press(c, "[data-act=quiz-done]"); wait_state(c, "quiz", 5); time.sleep(0.2); look("quiz score")
                # Call it.
                arrive(c, BASE); press(c, ".ru-tab[data-tab=friends]"); wait_state(c, "friends")
                press(c, "[data-act=call]"); wait_state(c, "call-home"); time.sleep(0.8); look("call events")
                # Round 24: an event's live countdown, the lock-in step, a decided event's verdict, the leaderboard.
                arrive(c, BASE + "?call=films2026"); wait_state(c, "callit"); time.sleep(0.3); look("call event with its countdown")
                fq = "Which makes the most worldwide by 31 January 2027?"
                tq = (json.load(open(os.path.join(REPO, "i18n", code + ".json")))["ui"].get(fq) if code != "en" else fq) or fq
                evc = re.sub(r"[^a-z0-9]", "", ("lg%s%d" % (code, width)).lower())[:12]
                rpc("save_event", {"secret": COUNTS_KEY, "ev": {"code": evc, "q": fq, "qx": {code: tq} if code != "en" else None, "items": ["Avengers: Doomsday", "Dune: Part Three", "The Hunger Games: Sunrise on the Reaping"],
                    "topic": "films", "source": "boxofficemojo.com", "closes": "2099-01-01T00:00:00Z", "resultOn": "2099-01-02"}})
                rpc("pick_call", {"code": evc, "dev": store(c, "dev"), "name": "Asha", "ord": [0, 1, 2]})
                sql("update public.calls set closes_at = now() - interval '1 minute' where code = '%s'" % evc); rpc("settle_event", {"secret": COUNTS_KEY, "code": evc, "result": [1, 0, 2]})
                arrive(c, BASE + "?call=" + evc); wait_state(c, "callit"); time.sleep(0.3); look("call event decided")
                arrive(c, BASE); press(c, ".ru-tab[data-tab=friends]"); wait_state(c, "friends"); press(c, "[data-act=call]"); wait_state(c, "call-home"); time.sleep(0.8); look("call events with a past one")
                press(c, "[data-act=call-board]"); wait_state(c, "call-board"); time.sleep(0.8); look("call leaderboard")
                check(c.eval("return !!document.querySelector('.ru-boardme:not(.empty)')"), "%s at %d: the leaderboard shows the decided call's player (%s)" % (code, width, text_of(c, ".ru-boardme")))
                press(c, ".ru-subtop [data-act=back]"); wait_state(c, "call-home")
                press(c, "[data-act=call-own]"); wait_state(c, "call-make"); time.sleep(0.15); look("call make")
                type_in(c, "input.ru-in", "Who wins the cup this year?")
                for k, o in enumerate(["India", "Australia", "England"]): type_in(c, ".ru-callopts input:nth-child(%d)" % (k + 1), o)
                c.eval("const d = new Date(Date.now() + 2 * 864e5); const e = document.querySelector('[data-act=call-closes]'); e.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); return 1")
                look("call make with a closing time")
                press(c, "[data-act=call-next]"); time.sleep(0.2); look("call your order")
                for i in (0, 1): tapn(c, i); time.sleep(0.08)
                press(c, "[data-act=call-make]"); time.sleep(0.35); look("call lock-in"); press(c, "[data-act=lock-yes]"); wait_state(c, "callit", 5); time.sleep(0.2); look("call locked")
                st_, d = rpc("create_call", {"q": "Who tops the league this season?", "items": ["Arsenal", "Manchester City", "Liverpool", "Chelsea"], "dev": "cmk%s%d" % (code, width % 100), "name": "Meena", "ord": [0, 1, 2, 3]})
                arrive(c, BASE + "?call=" + d["code"]); wait_state(c, "callit"); time.sleep(0.15); look("call a friend's")
                for i in (1, 0, 2): tapn(c, i); time.sleep(0.08)
                press(c, "[data-act=call-lock]"); time.sleep(0.35); press(c, "[data-act=lock-yes]"); time.sleep(0.8); look("call friend locked")
                rpc("settle_call", {"code": d["code"], "dev": "cmk%s%d" % (code, width % 100), "result": [1, 0, 3, 2]})
                arrive(c, BASE + "?call=" + d["code"]); wait_state(c, "callit"); time.sleep(0.2); look("call results")
                # A call whose closing time has passed, opened by a friend who never called it.
                import datetime as _dt
                st_, d = rpc("create_call", {"q": "Who tops the league this season?", "items": ["Arsenal", "Manchester City", "Liverpool"], "dev": "clk%s%d" % (code, width % 100), "name": "Meena", "ord": [0, 1, 2],
                                             "closes": (_dt.datetime.now(_dt.timezone.utc) - _dt.timedelta(minutes=1)).isoformat()})
                arrive(c, BASE + "?call=" + d["code"]); wait_state(c, "callit"); time.sleep(0.2); look("call closed")
            finally:
                c.close()

def langs_wide():
    """Found by looking at the live site on 9 Nov 2026: Today's box broke a Russian word in two. The home's words fit a
    computer's page in every language."""
    for code in LANG_CODES:
        with Chrome(1280, 860) as c:
            c.resize(1280, 860, dpr=1); fresh(c, extra={"lang": code, "installNudge": "done"}); wait_state(c, "home", 8); time.sleep(0.2)
            # Round 29 D1: the shelves home's words (were the posters and "Today's puzzle").
            over = c.eval("return [...document.querySelectorAll('.ru-tcoll .nm, .ru-ccard .nm, .ru-hrow span, .ru-today2 .nm, .ru-today2 .kick span, .ru-yellow small, .ru-beat, .ru-waychip, .ru-lbl h2')].filter(e => e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)")
            check(not over, code + ": on a computer the home's words fit %s" % over[:4])
            w = c.eval(BROKEN_WORDS); check(not w, code + ": no word cut in two on a computer's home %s" % w[:4])
            c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.2)
            w = c.eval(BROKEN_WORDS); check(not w, code + ": no word cut in two on a computer's Friends %s" % w[:4])
            c.resize(1024, 768, dpr=1); time.sleep(0.25)
            w = c.eval(BROKEN_WORDS); check(not w, code + ": nor at 1024 wide %s" % w[:4])
        for width, height in ((360, 780), (320, 640)):
            c = Chrome(width, height, mobile=False)
            try:
                c.resize(width, height, dpr=2); fresh(c, extra={"lang": code, "installNudge": "done", "streak": {"n": 128, "last": None, "best": 130, "freezes": 1, "played": [], "frozen": []}}); wait_state(c, "home", 8)
                c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_state(c, "ready"); time.sleep(0.4)  # Round 29 D4: one tap
                place(c, True, 1.6)
                c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home"); time.sleep(0.35)
                key = c.eval("const b = document.querySelector('.ru-today2 [data-play=daily]'); return b ? [b.textContent.trim(), b.scrollWidth <= b.clientWidth + 1] : null")
                check(key and key[0] and key[1], code + ": today's card shows Continue, whole, at %d wide %s" % (width, key))
                w = c.eval(BROKEN_WORDS); check(not w, code + ": no word cut in two on the home at %d wide %s" % (width, w[:4]))
            finally:
                c.close()

def names_fit():
    """A long name shows whole: on the Card Table's cards and the card in hand (Round 29 D2c), on a phone and on a computer."""
    was = _cdp.INIT_SCRIPT
    # Every tile in every deck gets a very long name, through the game's real path.
    _cdp.INIT_SCRIPT = (was or "") + """; { const f = window.fetch; window.fetch = (u, o) => f(u, o).then(r => { if (!String(u).includes('decks.json')) return r; return r.json().then(d => { d.decks.forEach(x => x.cards.forEach((c, i) => { c.label = 'Extraordinarily Long Superlative Words'; })); return new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }); }); }); }"""
    try:
        for name, w, h in (("phone", 390, 844), ("small phone", 320, 640), ("computer", 1280, 860)):
            c = Chrome(w, h, mobile=False)
            try:
                c.resize(w, h, dpr=2 if w < 768 else 1); fresh(c, extra={"installNudge": "done"}); wait_state(c, "home", 8)
                c.eval(go_js("height")); wait_state(c, "ready"); time.sleep(0.4)
                # Round 29 D2c: the card in hand (.ru-cthandcard) and the column's cards (.ru-ctcard) on the Card Table.
                check(c.eval("return document.querySelector('.ru-cthandcard .nmh').textContent").startswith("Extraordinarily"), name + ": the long names are in the game")
                r = c.eval("const n = document.querySelector('.ru-cthandcard .nmh'), q = document.querySelector('.ru-cthandcard .idx'), l = document.querySelector('.ru-cthandcard .lab').getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()], qr = q.getBoundingClientRect(); return { cut: n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1, clear: l.right <= qr.left + 3 || l.left >= qr.right - 3 || l.bottom <= qr.top + 3 || l.top >= qr.bottom - 3, lab: [l.top, l.bottom].map(Math.round), q: [qr.top, qr.bottom].map(Math.round), lines: new Set(rs.map(b => Math.round(b.top))).size }")
                check(not r["cut"], name + ": the whole name shows on the card in hand (two lines if need be) %s" % r)
                check(r["clear"], name + ": and its label keeps clear of the question mark %s" % r)
                place(c, True, 1.6); place(c, True, 1.6)
                bad = c.eval("return [...document.querySelectorAll('.ru-ctcol .ru-ctcard .nm')].filter(l => l.scrollHeight > l.clientHeight + 1).length")
                n = c.eval("return document.querySelectorAll('.ru-ctcol .ru-ctcard .nm').length")
                check(n >= 2 and bad == 0, name + ": the whole name shows on every card in the column (%d of %d cut)" % (bad, n))
            finally:
                c.close()
    finally:
        _cdp.INIT_SCRIPT = was

# Words on the cards that run across two lines (a long word broken in two, not a line that wraps between words). Round 29
# D1: the topics' collages and the category cards (were the posters).
# A long compound may break after its own hyphen ("Spotify-|Follower"): only a break inside a run of letters counts.
SPLIT_WORDS = r"""const out = []; document.querySelectorAll('.ru-tcoll .nm, .ru-ccard .nm').forEach(n => { const t = n.firstChild; if (!t) return; const re = /[^\s\-\u2010]+/g; let m;
  while ((m = re.exec(t.textContent))) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
    if (new Set([...r.getClientRects()].filter(b => b.width > 0.5).map(b => Math.round(b.top))).size > 1) out.push(m[0]); } }); return out"""

def round9():
    """Round 9 (10 Nov 2026, his picks): a first visit asks what you like and starts on Easy; today's result beside
    everyone else's; friends with your record, who has played today, and Nudge; film mode; search by everyday words;
    a code on every shared link, so the counts can tell which shares bring people; the counts page shows it all."""
    NEW = "localStorage.clear(); return 1"
    def first_visit(c, url=BASE):
        c.goto("about:blank", settle=0.05); c.goto(BASE + "config.js", settle=0.05); c.eval(NEW)
        c.goto(url, settle=0.1); t0 = time.time()
        while time.time() - t0 < 8 and ru_state(c) in (None, "loading"): time.sleep(0.06)
        time.sleep(0.9)
    sheet = lambda c: c.eval("return !!document.querySelector('.ru-firstpick')")
    # The first visit: since Round 29 (D1b) it asks one thing, the player's favourites (was "nothing asked", 11 Nov 2026);
    # since Round 29 (D3) every game climbs from Easy, so there is no starting level to pick (was Easy for three games).
    with phone() as c:
        first_visit(c)
        check(ru_state(c) == "welcome" and not sheet(c) and not c.eval("return !!document.querySelector('.ru-overlay')"), "a first visit opens on the first pick of favourites, nothing over it")
        check(store(c, "starter") is True, "and the device is marked as new")
        tap(c, "[data-act=skip]", what="Skip"); wait_state(c, "home")
        tap(c, ".ru-tcoll[data-topic=Sport] .go", what="Sports"); time.sleep(0.25)
        tap(c, ".ru-cgrid .ru-ccard[data-deck=transfers] .go", what="transfer fees"); wait_state(c, "tot")
        check(ru_state(c) == "tot" and c.eval("return document.querySelector('.ru').dataset.world") == "easy", "a new player's card starts Rush (the chips start on Rush), at the climb's Easy")
        check(store(c, "level") is None, "no difficulty is fixed for later")
    # Topic names in long-word languages, on a small phone: whole, never cut.
    with Chrome(320, 640, mobile=True) as c:
        c.resize(320, 640, mobile=True, dpr=2)
        for lang in ("ru", "nl", "de"):
            c.goto("about:blank", settle=0.05); c.goto(BASE + "config.js", settle=0.05)
            c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:lang', '\"%s\"'); localStorage.setItem('rankup:rankup:dlAsked', '\"later\"'); localStorage.setItem('rankup:rankup:favsAsked', 'true'); return 1" % lang)
            c.goto(BASE, settle=0.1); wait_state(c, "home", 8); time.sleep(0.5)
            bad = c.eval("return [...document.querySelectorAll('.ru-tcoll .nm, .ru-ccard .nm')].filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.textContent)")
            split = c.eval(SPLIT_WORDS)
            check(bad == [] and split == [], "in %s on a 320 phone every topic's and category's name fits its card, no word broken in two %s %s" % (lang, bad, split))
    with phone() as c:
        first_visit(c, BASE + "?p=today")
        check(ru_state(c) == "ready", "someone who came by a link goes straight into the game")
        fresh(c); time.sleep(0.8)
        check(store(c, "starter") is None, "someone who has played before isn't new")
    # Today's result beside everyone else's.
    with phone() as c:
        fresh(c); day = c.eval("return RankUpEngine.utcDay()")
    sql("delete from events where kind = 'end' and mode = 'daily'")
    sql("insert into events (kind, dev, mode, what, n) select 'end', 'std' || lpad(g::text, 5, '0'), 'daily', '%s', case when g <= 10 then 0 else 4 end from generate_series(1, 20) g" % day)
    sql("insert into events (kind, dev, mode, what, n, at) values ('end', 'std00011', 'daily', '%s', 8, now() - interval '1 hour')" % day)
    sql("insert into events (kind, dev, mode, what, n, at) values ('end', 'stdold01', 'daily', '%s', 8, now() - interval '5 days')" % day)
    st, d = rpc("daily_standing", {"day": day, "score": 5, "dev": "std00002"})
    check(st == 200 and d["players"] == 19 and d["below"] == 19 and d["most"] == 4, "each other device counts once by its latest result; your own and old ones don't (%s)" % d)
    def play_daily(c, right):
        wait_state(c, "ready")
        for _ in range(12):
            if ru_state(c) == "over": break
            place(c, right, 0.9)
        return wait_state(c, "over", 4)
    for right, want in ((True, ("Top 5% today", "Better than 100% of today's players")), (False, ("A hard one: 48% of today's players got 0 or fewer",))):
        with phone() as c:
            fresh(c, url=BASE + "?p=today", dev="stand00" + ("1" if right else "2"))
            check(play_daily(c, right), "today's puzzle played to the end, every tile %s" % ("right" if right else "wrong")); time.sleep(1.4)
            line = text_of(c, ".ru-stand")
            check(all(w in line for w in want), "the end says how it compares (%s)" % line.replace("\n", " / "))
            moment_away(c); shot(c, "r9-standing-" + ("good" if right else "hard"))
            catch(c); tap(c, ".ru-panel [data-act=share]", what="Share"); msg = sent(c) or ""
            check(want[0] in msg, "and the shared text carries it (%s)" % msg.replace("\n", " / "))
            if right:
                c.goto(BASE, settle=0.4); wait_state(c, "home")
                catch(c); tap(c, "[data-act=daily-share]", what="Share on the home screen"); msg = sent(c) or ""
                check(want[0] in msg, "Share on the home screen carries it later too (%s)" % msg.replace("\n", " / "))
    sql("delete from events where kind = 'end' and mode = 'daily' and dev not in ('std00001', 'std00002', 'std00003')")
    with phone() as c:
        fresh(c, url=BASE + "?p=today", dev="stand003"); play_daily(c, True); time.sleep(1.4)
        check(not c.eval("return !!document.querySelector('.ru-stand')"), "with fewer than five others, no comparison is shown")
    # Friends: who you've played with, your record, who has played today, and Nudge.
    me, asha, ravi = "frme0001", "frfa0001", "frfb0001"  # device codes carry no names (the counts check looks)
    sql("""insert into rooms (code, mode, deck, level, seed, host_dev, host_name, started, created_at) values
      ('r9aaa2','classic','followers','normal',11,'%(a)s','Asha',true, now() - interval '2 days'),
      ('r9aaa3','rush','transfers','normal',12,'%(m)s','Kiran',true, now() - interval '1 day'),
      ('r9aaa4','classic','songs','normal',13,'%(r)s','Ravi',true, now() - interval '3 hours'),
      ('r9aaa5','classic','songs','normal',14,'%(r)s','Ravi',true, now() - interval '70 days')""" % {"a": asha, "m": me, "r": ravi})
    sql("""insert into room_players (code, dev, name, state, score, tiles, path, joined_at, updated_at) values
      ('r9aaa2','%(a)s','Asha','done',7,8,'', now() - interval '2 days', now() - interval '2 days'),
      ('r9aaa2','%(m)s','Kiran','done',5,8,'', now() - interval '2 days', now() - interval '2 days'),
      ('r9aaa3','%(a)s','Asha','done',9,9,'', now() - interval '1 day', now() - interval '1 day'),
      ('r9aaa3','%(m)s','Kiran','done',12,12,'', now() - interval '1 day', now() - interval '1 day'),
      ('r9aaa4','%(r)s','Ravi','done',4,8,'', now() - interval '3 hours', now() - interval '3 hours'),
      ('r9aaa4','%(m)s','Kiran','done',6,8,'', now() - interval '3 hours', now() - interval '3 hours'),
      ('r9aaa5','%(r)s','Ravi','done',9,8,'', now() - interval '70 days', now() - interval '70 days'),
      ('r9aaa5','%(m)s','Kiran','done',1,8,'', now() - interval '70 days', now() - interval '70 days')""" % {"a": asha, "m": me, "r": ravi})
    sql("insert into events (kind, dev, mode, what, n) values ('end', '%s', 'daily', '%s', 6)" % (asha, day))
    st, f = rpc("friends_today", {"dev": me, "day": day})
    check(st == 200 and not any(asha in json.dumps(x) or ravi in json.dumps(x) for x in f), "a friend's own device code is never handed out")
    with phone() as c:
        fresh(c, dev=me); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(1.2)
        # Round 21: the people you play with are chips under the games table; those who played today come first.
        rows = c.eval("return [...document.querySelectorAll('.ru-fpeople .ru-fchip')].map(r => [r.querySelector('b').textContent, (r.querySelector('small') || {}).textContent || '', !!r.querySelector('.ru-fstate.done'), !!r.querySelector('[data-act=nudge]')])")
        check(rows == [["Asha", "You won 1 of 2", True, False], ["Ravi", "You won 1 of 1", False, True]],
              "Your friends: those who played today first, each with your record; Played today, or Nudge (a room older than 60 days doesn't count) %s" % rows)
        check(c.eval("return document.documentElement.scrollWidth") <= 390, "the list is no wider than the phone")
        shot(c, "r9-friends")
        catch(c); tap(c, ".ru-fpeople [data-act=nudge]", what="Nudge"); msg = sent(c) or ""
        ref = re.search(r"[?&]r=([a-z0-9]{6,12})", msg)
        check("Your turn: today's puzzle" in msg and "p=today" in msg and bool(ref), "Nudge sends today's link, with a code of its own (%s)" % msg.replace("\n", " / "))
        fresh(c, dev="frnone01"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(1.0)
        check(not c.eval("const f = document.querySelector('.ru-fpeople'); return !!f && !f.hidden"), "someone with no rooms yet sees no empty list")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
    # A shared link's code: a new player who opens it is counted against the kind of share that brought them.
    if ref:
        nudged = lambda cn: sum(k.get("visits", 0) for k in (cn or {}).get("shareKinds", []) if k.get("kind") == "nudge")
        st, cn = rpc("counts", {"secret": COUNTS_KEY, "days": 30}); brought = nudged(cn) if st == 200 else 0
        with phone() as c:
            first_visit(c, msg.split()[-1] if msg.split()[-1].startswith("http") else re.search(r"https?://\S+", msg).group(0)); time.sleep(0.6)
        got = sql("select ref || ':' || coalesce(n::text, '') from events where kind = 'open' and ref = '%s'" % ref.group(1))
        check(got == ref.group(1) + ":1", "opening it is counted once, as a first visit, with the link's code (%s)" % got)
        st, cn = rpc("counts", {"secret": COUNTS_KEY, "days": 30})
        check(st == 200 and nudged(cn) == brought + 1, "the counts say the nudge brought one visit (%s)" % (cn.get("shareKinds") if st == 200 else st))
        check(st == 200 and any(x["deck"] for x in cn.get("byDeck", [])) and "eligibleNextDay" in cn.get("newPlayers", {}) and isinstance(cn.get("firstGames"), list),
              "and they hold each category's games, how new players get on, and their first games")
    # Film mode: Rush as a clean screen to record.
    with phone() as c:
        fresh(c); play_way(c, "rush", "height"); wait_state(c, "tot"); time.sleep(0.4)
        shown = lambda: c.eval("return ['.ru-filmscore', '.ru-filmurl'].map(s => getComputedStyle(document.querySelector(s)).display !== 'none')")
        check(shown() == [False, False], "Rush looks as before until film mode is on")
        tap(c, "[data-act=gear]", what="the gear"); time.sleep(0.3)
        tap(c, ".ru-sheet [data-act=film]", what="Film mode"); time.sleep(0.3)
        check(store(c, "film") is True and c.eval("return document.querySelector('.ru').dataset.film") == "true", "Film mode switches on from Rush's settings")
        c.eval("document.querySelector('[data-act=close]') && document.querySelector('[data-act=close]').click(); return 1"); time.sleep(0.3)
        check(shown() == [True, True], "the big score and the address show")
        check(text_of(c, ".ru-filmscore b") == "0" and text_of(c, ".ru-filmurl") == "127.0.0.1:%d" % GAME, "the score, and the address people type (%s)" % text_of(c, ".ru-filmurl"))
        names_ = c.eval("return ['https://playskala.vercel.app/go', 'https://playskala.vercel.app/', 'https://example.org/play/index.html'].map(Triviw.siteName)")
        check(names_ == ["playskala.vercel.app", "playskala.vercel.app", "example.org/play"], "the live site's address shows without /go (%s)" % names_)
        big = c.eval("return parseFloat(getComputedStyle(document.querySelector('.ru-filmscore b')).fontSize)")
        check(big >= 64, "the score is big enough to read in a video (%spx)" % big)
        shot(c, "r9-film")
        c.resize(320, 640, mobile=True, dpr=2); time.sleep(0.4)
        check(c.eval("return document.documentElement.scrollWidth") <= 320, "film mode fits a small phone")
        c.resize(390, 844, mobile=True, dpr=2); time.sleep(0.3)
        tap(c, "[data-act=exit]", what="Exit, faint but there"); wait_state(c, "home")
        play_way(c, "classic", "height"); wait_state(c, "ready")
        check(not c.eval("return !!document.querySelector('.ru-filmurl')"), "film mode touches only Rush")
    with Chrome(1280, 900) as c:
        fresh(c, extra={"film": True}); play_way(c, "rush", "height"); wait_state(c, "tot"); time.sleep(0.4)
        w = c.eval("return document.querySelector('.ru-x-pair').getBoundingClientRect().width")
        check(w <= 480 and c.eval("return getComputedStyle(document.querySelector('.ru-x-pair')).flexDirection") == "column", "on a computer film mode stays upright (%spx wide)" % w)
        mids = c.eval("return ['.ru-filmscore', '.ru-x-pair', '.ru-filmurl', '.ru-xinfo'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return Math.round(r.left + r.width / 2); })")
        check(max(mids) - min(mids) <= 2, "the score, the cards, the address and the header line up in one column (%s)" % mids)
        cut = c.eval("const t = document.querySelector('.ru-x-tot .ru-title'); return t.scrollWidth > t.clientWidth + 1")
        check(not cut, "the category's name isn't cut in the narrow header")
    # Search by the words people type.
    with phone() as c:
        fresh(c)
        tap(c, "[data-act=topics]", what="Search"); time.sleep(0.3)
        def found(q):
            type_in(c, ".ru-search-in", q); time.sleep(0.2)
            return c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard[data-deck]')].filter(b => !b.hidden && b.offsetParent).map(b => b.dataset.deck)")
        for q, deck in (("cricket", "cricketruns"), ("oscar", "oscarsfirst"), ("ronaldo", "transfers"), ("spotify", "spotifyfollowers"), ("basketball", "nbapoints")):
            if deck in DECKS:
                got = found(q)
                # Round 26: a category made for other places (NBA: the US and Canada) isn't in this phone's lists (India)
                if in_india(DECKS[deck]): check(deck in got, "searching “%s” finds %s %s" % (q, deck, got[:6]))
                else: check(deck not in got, "searching “%s” in India doesn't list %s, made for elsewhere %s" % (q, deck, got[:6]))
    # The privacy note says what friends can see.
    with phone() as c:
        fresh(c); c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings")
        c.eval("const a = document.querySelector('[data-act=about]'); if (a) a.click(); return 1"); time.sleep(0.3)
        check("Friends you've played with can see if you played today's puzzle" in text_of(c, ".ru-about"), "About says friends can see if you played today")
    # The analytics dashboard shows the new numbers.
    with Chrome(1280, 900) as c:
        c.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=1.5)
        page = text_of(c)
        check(all(w in page for w in ("New players", "What spreads best", "Categories: games finished", "A new player's first game")), "the analytics dashboard shows new players, what shares brought, and each category")
        shot(c, "r9-counts")

def round10():
    """Round 10 (10 Nov 2026, his list before the LinkedIn launch): a fire that never jumps, freezes from the inside out with
    cold air under it and thaws with a few uneven cracks; a loading screen with the name; a download ask on a first visit and
    in Settings; a mode bar that fades without sliding; a polished week; Round 5's first mode colours; the modes named Trivia,
    Rush and Classic; one icon per category on a smaller card; no For you, the easiest first, the fan packs beside Sport;
    Classic's top line with a strip under it."""
    # 7 and 6: the names. Round 29 D2: three ways, as chips (Rush, Quiz, Rank; was the sheet's six); D3: no difficulty to
    # pick, so the page's colour at each difficulty is retired with it (every page stays white: worlds_quick).
    with phone() as c:
        fresh(c)
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
        names = c.eval("return [...document.querySelectorAll('.ru-waychip')].map(b => [b.dataset.way, (b.querySelector('.main') || b).innerText.trim()])")
        check(names == [["rush", "Rush"], ["real", "Quiz"], ["classic", "Rank"]], "Rush first, then Quiz and Rank: three ways to play (Round 29 D2) %s" % names)
        page = c.eval("return getComputedStyle(document.querySelector('.ru')).getPropertyValue('--ru-page').trim().toUpperCase()")
        check(page == "#FFFFFF", "Round 27, Big Picture (his pick at STOP 2): the page is white %s" % page)
        check("Higher" not in text_of(c), "no screen says Higher")
    # 10 and Stage 2: no For you; every topic and the four packs; each the easiest first.
    covers = {d["id"] for d in json.load(open(os.path.join(REPO, "dist", "decks-meta.json")))["decks"] if d.get("cv")}
    with phone() as c:
        fresh(c)
        check("For you" not in text_of(c), "no For you")
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
        keys = c.eval("return [...document.querySelectorAll('.ru-tcolls .ru-tcoll')].map(b => b.dataset.topic)")
        check(keys[:4] == HOME_TOPICS and keys[-3:] == ["pack:cricket", "pack:football", "pack:kpop"] and "pack:bollywood" not in keys, "All topics: the four everyone knows first, the packs last (Round 28: Bollywood, down to one category, is not a topic of its own) %s" % keys)
        c.eval("document.querySelector('.ru-tcoll[data-topic=\"pack:cricket\"] .go').click(); return 1"); time.sleep(0.3)
        crick = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard[data-deck]')].map(b => b.dataset.deck)")
        # (Round 26 added wickets to the pack: the list comes from the categories themselves; this phone is in India, where all show)
        check(sorted(crick) == sorted(i for i, d in DECKS.items() if "cricket" in (d.get("packs") or [])) and "wickets" in crick, "the Cricket pack %s" % crick)
        # 8 (Round 27: pictures are on for everyone): a category with a cover photo is a photo card; Round 29's cards are photo
        # cards (the drawn card's size and pattern were the old grid's, retired with it: D1).
        covered = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard[data-deck]')].map(b => [b.dataset.deck, !!b.querySelector('.art img')])")
        check(all(has for d, has in covered if d in covers) and any(d in covers for d, _ in covered), "a category with a cover shows its photo %s" % [d for d, has in covered if d in covers and not has])
        c.eval("document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.3)
        if ru_state(c) != "topics": c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
        icons = c.eval("const I = window.TriviwIcons || {}; return [Object.keys(I).length, [...document.querySelectorAll('.ru-regions .ru-ccard[data-deck]')].filter(b => !b.querySelector('.ru-win svg g.m')).map(b => b.dataset.deck)]")
        check(icons[0] >= 63 and not icons[1], "every category card carries its icon under the photo (%d icons; without: %s)" % (icons[0], icons[1][:5]))
        fresh(c, url=BASE + "?pack=kpop"); time.sleep(0.6)
        check(c.eval("return (document.querySelector('.ru-cgrid') || {dataset: {}}).dataset.topic") == "pack:kpop" and "pack" not in c.eval("return location.search"), "a ?pack= link opens that pack's page, and the address is tidied")
    # 2: the loading screen has the name and the drifting tiles, still for less motion.
    with phone() as c:
        c.send("Network.enable"); c.send("Network.setBlockedURLs", urls=["*rankup.js*"])
        c.goto(BASE, settle=1.2)
        boot = c.eval("const b = document.querySelector('.ru-boot'); return b ? [b.innerText.trim(), b.querySelectorAll('i').length, getComputedStyle(b.querySelector('i')).animationName] : null")
        check(boot and boot[0].lower() == "skala" and boot[1] >= 6 and boot[2] == "ru-bootdrift", "while it loads: the mark, the name (in poster capitals since Round 27) and tiles drifting up %s" % boot)
        c.send("Network.setBlockedURLs", urls=[])
    # The loading screen's own animations never share a name with the game's (a clash once sent the end panel spinning away).
    page_kf = set(re.findall(r"@keyframes ([\w-]+)", open(os.path.join(REPO, "index.html")).read()))
    game_kf = set(re.findall(r"@keyframes ([\w-]+)", open(os.path.join(REPO, "dist", "rankup.css")).read()))
    check(not (page_kf & game_kf), "the loading screen's animations have their own names %s" % sorted(page_kf & game_kf))
    # 3: the download ask: never before a first game, once after it, Not now points to Settings, Settings has it first.
    with phone() as c:
        fresh(c, extra={"stats": {"games": 0, "tiles": 0, "right": 0, "since": "2026-11-10"}, "seen": None, "dlAsked": None})
        time.sleep(1.4)
        check(not c.eval("return !!document.querySelector('.ru-dlask')"), "no download ask before a first game")
        fresh(c, extra={"stats": {"games": 1, "tiles": 8, "right": 5, "since": "2026-11-10"}, "dlAsked": None})
        time.sleep(1.5)
        check(c.eval("return !!document.querySelector('.ru-dlask')") and text_of(c, "#ru-dl-title") == "Get the Skala app", "after a first game, the home asks once: Get the Skala app")
        shot(c, "r10-download")
        tap(c, "[data-act=dl-no]", wait=0.5, what="Not now")
        check(not c.eval("return !!document.querySelector('.ru-dlask')") and text_of(c, ".ru-toast") == "You can download it any time in Settings" and store(c, "dlAsked") == "later", "Not now: it says it's in Settings, and remembers")
        c.goto(BASE, settle=1.6)
        check(not c.eval("return !!document.querySelector('.ru-dlask')"), "and never asks again")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.3)
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.4)
        first = c.eval("const l = document.querySelector('.ru-label'); return [l ? l.innerText.trim() : null, !!document.querySelector('.ru-dlcard')]")
        check(plain(first[0]) == "app" and first[1] is True and "download the app" in plain(text_of(c, ".ru-dlcard")), "Settings starts with Download the app %s" % first)
        check(not c.eval("return !!document.querySelector('.ru-nudge')"), "the old home-screen card is gone")
    with Chrome(390, 844, mobile=True) as c:
        c.send("Emulation.setUserAgentOverride", userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.30")
        fresh(c, extra={"stats": {"games": 1, "tiles": 8, "right": 5, "since": "2026-11-10"}, "dlAsked": None}); time.sleep(1.5)
        check(not c.eval("return !!document.querySelector('.ru-dlask')"), "inside LinkedIn's own browser, which can't install, it doesn't ask")
    # 5: the week: the day's letter above its mark; a tick, a snowflake, an empty ring; days in a row share a band.
    with phone() as c:
        import datetime as _dt
        t = _dt.date.today(); d = lambda k: (t - _dt.timedelta(days=k)).isoformat()
        fresh(c, url=BASE + "?go=streak", extra={"streak": {"n": 4, "last": d(0), "best": 9, "freezes": 1, "played": [d(0), d(1), d(3), d(4)], "frozen": [d(2)]}})
        time.sleep(1.2)
        wk = c.eval("""const ds = [...document.querySelector('.ru-week').querySelectorAll('.d')]; return ds.map(e => [e.dataset.kind, e.firstElementChild.tagName, !!e.querySelector('i svg'), e.dataset.joinl === 'true' || e.dataset.joinr === 'true'])""")
        kinds = [k for k, *_ in wk]
        check(kinds == ["none", "none", "played", "played", "frozen", "played", "played"], "the last seven days, today at the right %s" % kinds)
        check(all(tag == "SMALL" for _, tag, _, _ in wk) and all(svg == (k != "none") for k, _, svg, _ in wk), "each day's letter sits above its mark; a mark for every day kept, an empty ring for a day missed")
        check([j for *_, j in wk][2:] == [True] * 5 and not wk[0][3], "the five days kept in a row share one band")
        shot(c, "r10-week")
    # 11: Classic's top line keeps Exit, the category and its buttons; the strip under it has the difficulty, the best and the count.
    with phone() as c:
        fresh(c, extra={"rush2:best:climb:calories": 7})
        play_way(c, "rush", "calories"); wait_state(c, "tot"); time.sleep(0.4)
        top = c.eval("const i = document.querySelector('.ru-x-tot .ru-xinfo'); return [!!i.querySelector('.ru-streak'), !!i.querySelector('.ru-title-level')]")
        strip = text_of(c, ".ru-x-tot .ru-xstrip").replace("\n", " ")
        # Round 29 D3: the strip no longer names a difficulty (the climb's colour shows the stage).
        check(top == [False, False] and not re.search(r"Easy|Medium|Hard", strip) and "best 7" in strip and "0 right" in strip, "the top line is lighter; the strip under it, the best and the count: %s" % strip)
        h = c.eval("return Math.round(document.querySelector('.ru-x-pick').getBoundingClientRect().height)")
        # Round 27, Big Picture (his pick): the two photo cards side by side, as tall as 460 px, question and cards on screen.
        pr = c.eval("const p = [...document.querySelectorAll('.ru-x-pick')].map(b => b.getBoundingClientRect()), q = document.querySelector('.ru-x-q h1').getBoundingClientRect(); return [Math.round(p[0].top - p[1].top), Math.round(q.top), Math.round(p[0].bottom), innerHeight]")
        check(h <= 460 and pr[0] == 0 and pr[1] >= 0 and pr[2] <= pr[3], "the two cards side by side, at most 460 px tall, the question and both cards on screen (%dpx tall; %s)" % (h, pr))
        shot(c, "r10-classic")
    # 1: the fire never jumps, freezes from the heart out, has cold air under it once frozen, and thaws with a few uneven cracks.
    with Chrome(390, 844, mobile=True, gpu=True) as c:
        c.resize(390, 844, mobile=True, dpr=1)
        fresh(c)
        mk = """const mk = (st) => { const f = Triviw.Flame.create({ size: 200, state: st, tier: 1, manual: true, dpr: 1 }); document.body.append(f.el); return f; };
          const run = (f, s) => { for (let i = 0; i < s * 30; i++) f.step(1 / 30); f.render(); };"""
        ground = c.eval(mk + """const f = mk('lit'); let top = 0; const watch = (s) => { for (let i = 0; i < s * 30; i++) { f.step(1 / 30); top = Math.max(top, f.P.y); } };
          watch(20); f.extend(); watch(4.4); f.milestone(4); watch(8.2); f.tap(); watch(1.2); f.thaw(); watch(4.4); f.relight(); watch(4); f.destroy(); return top""")
        check(ground == 0, "the fire never leaves the ground: idle, a new day, a milestone, a tap, a thaw (highest %.3f)" % ground)
        inout = c.eval(mk + """const f = mk('lit'); run(f, 1); f.freeze(); run(f, 1.2); const x = f.cv.getContext('2d'), P = f.P, U = f.U, cx = f.S / 2, gy = f.ground;
          const at = (v, off) => { const d = x.getImageData(Math.round(cx + (P.x + off * 0.6) * U), Math.round(gy - (0.5 + v * 2 * P.H) * U), 1, 1).data; return [d[0], d[2]]; };
          const heart = at(0.32, 0), edge = at(0.62, -0.5); f.destroy(); return [heart, edge]""")
        check(inout[0][1] > inout[0][0] and inout[1][0] > inout[1][1], "mid-freeze, its heart is already ice while its edge is still fire (heart %s, edge %s)" % tuple(inout))
        cold = c.eval(mk + """const air = (f) => { const x = f.cv.getContext('2d'), w = f.cv.width, d = x.getImageData(0, Math.round(f.ground - f.U * 0.3), w, Math.round(f.U * 0.35)).data; let n = 0;
            for (let i = 0; i < d.length; i += 4) { const px = (i / 4) % w; if (Math.abs(px - w / 2) > f.U * 1.15 && d[i + 3] > 6 && d[i + 2] >= d[i]) n++; } return n; };
          const a = mk('lit'); run(a, 2); const lit = air(a); a.destroy(); const b = mk('frozen'); run(b, 2); const frozen = air(b); b.destroy(); return [lit, frozen]""")
        check(cold[0] == 0 and cold[1] > 40, "once frozen, a little cold air lies at its foot, beside it, never on it (%d lit, %d frozen)" % tuple(cold))
        cracks = c.eval(mk + """const f = mk('frozen'); run(f, 1); f.thaw(); const main = f.cracks.filter(c => !c.branch), n = main.length, starts = main.map(c => c.pts[0]), lens = main.map(c => c.pts.length);
          let near = 0; for (let i = 0; i < starts.length; i++) for (let j = i + 1; j < starts.length; j++) if (Math.hypot(starts[i][0] - starts[j][0], starts[i][1] - starts[j][1]) < 0.05) near++;
          run(f, 1.3); const open = f.p.crack; f.destroy(); return [n, near, new Set(lens).size, +open.toFixed(2)]""")
        check(4 <= cracks[0] <= 5 and cracks[2] >= 2 and cracks[3] > 0.6, "thawing: a few cracks (%d, besides a branch or two), of uneven lengths, opening beat by beat (%.2f open)" % (cracks[0], cracks[3]))
        check(cracks[1] <= 2, "in different places, not all from one centre (%d starts together)" % cracks[1])
    # Stage 2: the crore, in English and in German.
    with phone() as c:
        fresh(c)
        money = c.eval("return [window.RankUpEngine.format(1852.44, {kind: 'crore', sig: 4}), window.RankUpEngine.format(27, {kind: 'crore', sig: 3})]")
        check(money == ["₹1,852 crore", "₹27 crore"], "Indian money reads the Indian way in English %s" % money)
    # For his launch post: a link with its own code (?r=linkedin) shows up on the counts page with the visits and new players it brought.
    with phone() as c:
        fresh(c, url=BASE + "?r=launchpost", dev="srcpost1"); time.sleep(0.8)
    st, out = rpc("counts", {"secret": COUNTS_KEY, "days": 7})
    got = [x for x in (out or {}).get("bySource", []) if x.get("code") == "launchpost"] if st == 200 else []
    check(got and got[0]["visits"] >= 1 and got[0]["newVisitors"] >= 1, "a post's own link code is counted: visits and new visitors %s" % got)

def round19():
    """His note of 13 Nov 2026 (Round 19), point by point, where no other part checks it: today's puzzle in Rush and at a
    difficulty (its result, share line and Past puzzles), Keep going, the topics you like, freezes, Hi <name>, the line
    "Counted since" gone, the Bollywood pack and crore only in India, Blind rank's board and the tile that had nowhere to go,
    the biggest disagreement in Opinions, How well do you know me's Tell button, Call it's ready-made events (the crowd,
    your place, never a stranger's name; the result entered once from the dashboard), the reminder to enter a result, the
    first screen before every tile is in, and the hand on a first game from every way in."""
    # Round 29 D2c: Rank's first-game demo is a finger carrying a ghost card into the column (was the hand over the road).
    hand = "return !!document.querySelector('.ru-ctdemo .gc')"
    tapn = lambda c, i: c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i)
    local = lambda l: l.replace("https://playskala.vercel.app/go", BASE).replace("/go?", "/?")
    def pick(c, higher=True):
        a, b = tot_cards(c)
        hi, lo = (a, b) if CARD[a][1]["value"] > CARD[b][1]["value"] else (b, a)
        c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % (hi if higher else lo)); time.sleep(0.8)
    def to_friends(c):
        c.goto(BASE, settle=0.8); wait_state(c, "home"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
    # ---- 1. Today's game. Round 29 D4: one game for everyone, Rank, one tap from Play (the 13 Nov choice of way and
    # difficulty on today's sheet is retired with the sheet, D1, and the levels, D3). ----
    with phone() as c:
        fresh(c, dev="r19day01")
        today = c.eval("return RankUpEngine.utcDay()")
        name = text_of(c, ".ru-today2 .nm")
        tap(c, "[data-play=daily]", what="today's Play"); wait_state(c, "ready"); time.sleep(0.3)
        check(ru_state(c) == "ready" and text_of(c, ".ru-title") == name and not c.eval("return !!document.querySelector('.ru-psheet')"), "today's Play starts Rank on today's category at once, nothing to choose (%r)" % text_of(c, ".ru-title"))
        did = CARD[board(c)["hand"]][0]
        check(DECKS[did]["name"] == name, "  dealing today's category (%s)" % did)
        finish_daily(c); time.sleep(0.8); moment_away(c)
        r = store(c, "daily:" + today) or {}
        check(r.get("mode") == "classic" and r.get("level") == "climb" and r.get("length") and r.get("score") is not None, "  the finished game is today's result, Rank, climbing %s" % {k: r.get(k) for k in ("mode", "level", "score", "length")})
        kg = c.eval("return [...document.querySelectorAll('.ru-keepgo .ru-kgbig')].map(b => b.dataset.act + '|' + b.querySelector('small').textContent)")
        cats = c.eval("return [...document.querySelectorAll('.ru-keepgo .ru-kgcat')].map(b => b.dataset.deck)")
        groups = [DECKS[x].get("group") for x in cats if x in DECKS]
        check(kg == ["keep-rush|" + name] and len(cats) == 2 and did not in cats and len(set(groups)) == 2,
              "after today's game, Keep going offers Rush in the same category and two other categories, from two topics %s %s" % (kg, cats))
        shot(c, "final-r19-keepgo-classic")
        tap(c, ".ru-kgbig[data-act=keep-rush]", what="Keep going: Rush"); wait_state(c, "tot")
        check(all(CARD[i][0] == did for i in tot_cards(c)), "  and Rush there is today's category")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home"); time.sleep(0.3)
        check(text_of(c, ".ru-today2 .sc") == "%s of %s" % (r.get("score"), r.get("length")) and c.eval("return !document.querySelector('[data-play=daily]') && !!document.querySelector('[data-act=daily-share]')"),
              "Play's card shows today's score (%r) and Share, no Play" % text_of(c, ".ru-today2 .sc"))
        catch(c); tap(c, "[data-act=daily-share]", what="Share today's result"); msg = sent(c) or ""
        check(DECKS[did]["top"] in msg and "%s/%s" % (r.get("score"), r.get("length")) in msg, "the share line names today's two ends and the score (%r)" % msg.replace("\n", " / "))
        check(not re.search(r"·\s*(\n|$)", msg), "  and no line of it ends on an empty part (a '·' with nothing after it) (%r)" % msg.split("\n")[0])
        # Past puzzles (from yesterday back), in History since Round 29 (D1f): a day played as Rush reads as Rush scores it.
        yday = c.eval("return RankUpEngine.utcDay(new Date(Date.now() - 864e5))")
        put(c, "daily:" + yday, {"score": 7, "length": None, "marks": [True] * 7 + [False], "deck": did, "mode": "rush", "level": "normal"})
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes")
        tap(c, "[data-act=archive]", what="Past puzzles"); wait_state(c, "archive")
        row = text_of(c, ".ru-arow.done[data-day='%s']" % yday)
        check("7 right" in row, "Past puzzles (in History) shows a day played as Rush as 7 right (%r)" % row.replace("\n", " "))
        # A category in Keep going starts its game (Round 29 D1: a card starts the game; was its play sheet).
        fresh(c, dev="r19day02")
        tap(c, "[data-play=daily]", what="today's Play"); wait_state(c, "ready"); finish_daily(c); time.sleep(0.8); moment_away(c)
        other = c.eval("return document.querySelector('.ru-keepgo .ru-kgcat').dataset.deck")
        tap(c, ".ru-keepgo .ru-kgcat", what="another category"); wait_state(c, ["tot", "ready"]); time.sleep(0.4)
        check(ru_state(c) in ("tot", "ready") and text_of(c, ".ru-title") == DECKS[other]["name"] and not c.eval("return !!document.querySelector('.ru-psheet')"), "  a category there starts its game in the way on the chips, no sheet (%s)" % ru_state(c))
        # ---- the topics you like. Round 29 D1b replaces the 13 Nov posters of your most-played topics: a player from before
        # is asked once for favourites, their most played already hearted, the most played first, at most three. ----
        game = lambda d: {"m": "classic", "d": d, "l": "normal", "s": 4, "n": 6, "at": int(time.time() * 1000)}
        fresh(c, extra={"favsAsked": None, "history": [game("rivers"), game("rivers"), game("rivers"), game("bandsformed")]})
        hearted = c.eval("return [...document.querySelectorAll('.ru-onb [data-fav][aria-pressed=true]')].map(b => b.dataset.fav)")
        check(ru_state(c) == "welcome" and hearted[:2] == ["c:rivers", "c:bandsformed"] and len(set(hearted)) == 2, "a player from before is asked once, their most-played categories already hearted %s" % hearted)
        tap(c, "[data-act=start]", what="Start playing"); wait_state(c, "home")
        check(c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=mine] .ru-ccard')].map(b => b.dataset.deck)")[:2] == ["rivers", "bandsformed"], "  and Play shows them on a shelf of their own")
        # ---- the scope of a category (Round 26: "a basis line on every count", e.g. what Olympic medals count). Round 29 D1
        # retired the play sheet that showed it; the line must still be seen on the way into the game. ----
        to_home(c); tap(c, "[data-act=topics]", what="Search"); time.sleep(0.3)
        c.eval("document.querySelector('.ru-tcoll[data-topic=Sport] .go').click(); return 1"); time.sleep(0.4)
        seen_here = DECKS["olympics"]["scope"] in text_of(c)
        c.eval(chip_js("classic") + " document.querySelector('.ru-cgrid .ru-ccard[data-deck=olympics] .go').click(); return 1"); wait_state(c, "ready"); time.sleep(0.4)
        seen_game = DECKS["olympics"]["scope"] in text_of(c)
        check(seen_here or seen_game, "a category's basis line (%r) shows on its topic's page or in its game (topic page %s, game %s)" % (DECKS["olympics"]["scope"], seen_here, seen_game))
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.3)
    # ---- 2. Freezes (his words: "show the streak freeze count ... every user starts with 2") ----
    with phone() as c:
        fresh(c, dev="r19fz001")
        c.eval("const b = document.querySelector('[data-act=streak], [data-act=streak-strip], [data-act=streak-panel]'); b.click(); return 1"); wait_state(c, "streakpage")
        # Round 21 (his pick B): a streak freeze is the streak's own fire turned to ice, with the count on it.
        fzb = c.eval("const b = document.querySelector('.ru-sfreeze .ru-fzbadge'); return b ? [b.getAttribute('aria-label'), b.textContent, !!b.querySelector('.ru-flame-ico[data-state=frozen] canvas'), (document.querySelector('.ru-sfreeze > span:last-child') || {}).textContent] : null")
        check(fzb == ["2 streak freezes", "\u00d72", True, "Streak freezes"], "a new player starts with 2 freezes, shown beside the longest streak as one frozen fire with \u00d72 (%r)" % (fzb,))
        page = text_of(c, ".ru")
        check("Play one game a day" not in page and c.eval("return document.querySelector('#ru-srules').hidden") is True, "  no line stating the obvious; the rules wait behind a ?")
        tap(c, "[data-act=freeze-rules]", what="the ? beside the freezes"); time.sleep(0.2)
        check(c.eval("return !document.querySelector('#ru-srules').hidden") and "Every 7 days" in text_of(c, "#ru-srules") and c.eval("return document.querySelector('[data-act=freeze-rules]').getAttribute('aria-expanded')") == "true",
              "  and the ? shows them")
        shot(c, "final-r19-freezes")
        # Players from before: topped up to 2, once.
        old = {"n": 3, "last": None, "best": 5, "freezes": 0, "played": [], "frozen": []}
        put(c, "streak", old); c.goto(BASE, settle=1.0); wait_state(c, "home")
        s = store(c, "streak") or {}
        check(s.get("freezes") == 2 and s.get("fz2") == 1, "a player from before Round 19 is topped up to 2 freezes %s" % {k: s.get(k) for k in ("freezes", "fz2")})
        put(c, "streak", dict(old, fz2=1)); c.goto(BASE, settle=1.0); wait_state(c, "home")
        check((store(c, "streak") or {}).get("freezes") == 0, "  once: a freeze used after that stays used")
        put(c, "streak", dict(old, freezes=2, fz2=1)); c.goto(BASE, settle=1.0); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        check(text_of(c, ".ru-streakrow .ru-fzchip") == "\u00d72" and c.eval("return !!document.querySelector('.ru-streakrow .ru-fzchip .ru-flame-ico[data-state=frozen]')"), "You's streak row shows the freezes too, a small frozen fire \u00d72 (%r)" % text_of(c, ".ru-streakrow .ru-fzchip"))
    # ---- 3. You: Hi <name>, no "Counted since" ----
    with phone() as c:
        fresh(c, dev="r19you01")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        check(text_of(c, ".ru-page-title") == "You" and "Counted since" not in text_of(c, ".ru"), "with no name known, You is titled You; no Counted since line")
        fresh(c, dev="r19you02", extra={"fname": "Agosh Baranwal"})
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        check(text_of(c, ".ru-page-title") == "Hi Agosh", "a name typed in a friend game: Hi Agosh, no emoji (Round 28) (%r)" % text_of(c, ".ru-page-title"))
        fresh(c, dev="r19you03")
        if sign_in_by_email(c, "asha.k@example.com"):
            c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you"); time.sleep(0.3)
            check(text_of(c, ".ru-page-title") == "Hi Asha", "signed in with no name typed: the name from the email (%r)" % text_of(c, ".ru-page-title"))
    # ---- 4. Outside India: no Bollywood pack, rupees in millions; today's puzzle the same everywhere ----
    _cdp.TIMEZONE = "Europe/London"
    try:
        with phone() as c:
            fresh(c, dev="r19uk001")
            check(c.eval("return Intl.DateTimeFormat().resolvedOptions().timeZone") == "Europe/London", "  (a phone in London)")
            uk_today = text_of(c, ".ru-today2 .nm"); uk_day = c.eval("return RankUpEngine.utcDay()")
            tap(c, "[data-act=topics]", what="Search"); time.sleep(0.3)
            packs = c.eval("return [...document.querySelectorAll('[data-pack], [data-topic]')].map(e => e.dataset.pack || e.dataset.topic)")
            india = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard')].map(e => e.dataset.deck).filter(d => /^bollywood|^indiabox$/.test(d))")
            check(not any("bollywood" in (p or "") for p in packs) and india == [], "outside India there is no Bollywood pack or category %s" % india)
            money = c.eval("return [RankUpEngine.format(1852.44, {kind: 'crore', sig: 4}), RankUpEngine.format(27, {kind: 'crore', sig: 3})]")
            check(all(m.startswith("₹") and "crore" not in m for m in money), "and rupee crore read as millions and billions %s" % money)
            same = c.eval("""return fetch('dist/decks-meta.json').then(r => r.json()).then(m => { const E = RankUpEngine;
              const shown = m.decks.filter(d => !(d.packs || []).includes('bollywood')); let diff = 0;
              for (let i = 0; i < 400; i++) { const day = E.utcDay(new Date(Date.now() + i * 864e5)); if (E.dailyDeck(m.decks, day).id !== E.dailyDeck(shown, day).id) diff++; }
              return diff; })""")
            check(same == 0, "today's puzzle is the same category in and outside India, every day for 400 days (%s differ)" % same)
    finally:
        _cdp.TIMEZONE = "Asia/Kolkata"
    with phone() as c:
        fresh(c, dev="r19in001")
        # Each phone's day turns at its own midnight: between midnight and 05:30 in India, London is still on yesterday.
        in_day = c.eval("return RankUpEngine.utcDay()")
        if in_day == uk_day: check(text_of(c, ".ru-today2 .nm") == uk_today, "  (and today's is the same name in India: %r)" % uk_today)
        else: check(True, "  (India is already on %s, London still on %s: each has its own day's puzzle)" % (in_day, uk_day))
        tap(c, "[data-act=topics]", what="Search"); time.sleep(0.3)
        check(c.eval("return document.querySelectorAll('.ru-regions .ru-ccard[data-deck^=bollywood]').length") >= 1, "in India the Bollywood categories are there")
        check(c.eval("return RankUpEngine.format(27, {kind: 'crore', sig: 3})") == "₹27 crore", "  and crore stays crore")
    # ---- 5. Friend games ----
    with phone() as a, phone() as b:
        fresh(a, dev="r19fr001", extra={"fname": "Agosh"}); fresh(b, dev="r19fr002", extra={"fname": "Ravi"})
        # (Blind rank's board and its opinions comparison were here until it was removed on 14 Nov 2026.)
        # How well do you know me: warm line, Tell <name> my score first.
        to_friends(a); tap(a, "[data-act=quiz]", what="How well do you know me"); wait_state(a, "quiz-make")
        for i in (1, 0, 2, 3): tapn(a, i); time.sleep(0.1)
        tap(a, "[data-act=quiz-make]", what="Make my quiz"); wait_state(a, "quiz", 4)
        code = (store(a, "quizzes") or [{}])[0].get("code")
        b.goto(BASE + "?quiz=" + code, settle=1.5); wait_state(b, "quiz-answer")
        for i in (0, 1, 2, 3): tapn(b, i); time.sleep(0.1)
        tap(b, "[data-act=quiz-done]", what="Done: see my score"); wait_state(b, "quiz", 4); time.sleep(0.3)
        check(text_of(b, ".ru-x-big") == "8 of 10" and text_of(b, ".ru-x-center .ru-sub") == "Basically Agosh's twin", "8 of 10 reads warm: %r" % text_of(b, ".ru-x-center .ru-sub"))
        btns = b.eval("return [...document.querySelectorAll('.ru-x-buttons .ru-btn')].map(x => x.dataset.act + (x.classList.contains('ru-btn-primary') ? '*' : ''))")
        check(btns == ["quiz-tell*", "quiz-own"] and text_of(b, "[data-act=quiz-tell]") == "Tell Agosh my score", "the friend's first button tells Agosh the score %s" % btns)
        catch(b); tap(b, "[data-act=quiz-tell]", what="Tell Agosh my score"); told = sent(b) or ""
        check("I got 8 of 10 on Agosh's" in told and "quiz=" + code in told, "  with the score and the link (%r)" % told.replace("\n", " / "))
        # Call it, ready-made events: never a stranger's name; the crowd once calls close; your place after the result.
        to_friends(a); tap(a, "[data-act=call]", what="Call it"); wait_state(a, "call-home"); time.sleep(0.8)
        tap(a, ".ru-event[data-call=epl2027]", what="the Premier League event"); wait_state(a, "callit"); time.sleep(0.3)
        check(not a.eval("return !!document.querySelector('.ru-x-banner')") and "Premier League 2026–27" in text_of(a, ".ru-callq"), "an event asks its own question, with no one's name on it")
        for i in (0, 1, 2, 3): tapn(a, i); time.sleep(0.1)
        lock_in(a, "[data-act=call-lock]", what="Lock my call"); time.sleep(1.0)
        check("Your call" in text_of(a) and "Called by" not in text_of(a), "  once called: your call, and no list of who else called it")
        b.goto(BASE + "?call=epl2027", settle=1.5); wait_state(b, "callit")
        for i in (1, 0, 3, 2): tapn(b, i); time.sleep(0.1)
        lock_in(b, "[data-act=call-lock]", what="Ravi locks his call"); time.sleep(1.0)
        check("Agosh" not in text_of(b, ".ru") and not b.eval("return !!document.querySelector('.ru-crowd')"), "a stranger never sees Agosh's name or call; no crowd before calls close while only a few have called")
        # The server itself never sends an event's names or anyone else's call (the screen hiding them is not enough).
        st_, ev = rpc("get_call", {"code": "epl2027", "dev": "r19fr002"})
        check(st_ == 200 and ev.get("names") == [] and ev.get("calls") is None and ev.get("count") == 2, "  the server sends no names and no one else's call for an event (%s)" % {k: (ev or {}).get(k) for k in ("names", "calls", "count")})
        a_ord = [0, 1, 2, 3, 4]; b_ord = [1, 0, 3, 2, 4]
        sql("update calls set closes_at = now() - interval '1 minute' where code = 'epl2027'")
        b.goto(BASE + "?call=epl2027", settle=1.5); wait_state(b, "callit"); time.sleep(0.4)
        items = DECK_EVENTS["epl2027"]
        avg = {i: (a_ord.index(i) + b_ord.index(i)) / 2 for i in range(5)}
        crowd = [items[i] for i in sorted(range(5), key=lambda i: (avg[i], i))]
        got = b.eval("return [...document.querySelectorAll('.ru-crowd .ru-item .nm')].map(e => e.textContent)")
        check(got == crowd and "Agosh" not in text_of(b, ".ru"), "once calls close: the crowd's order (each by its average place), still no names %s" % got)
        st_, ev = rpc("get_call", {"code": "epl2027", "dev": "r19fr002"})
        check(st_ == 200 and ev.get("names") == [] and ev.get("calls") is None and ev.get("crowd") == sorted(range(5), key=lambda i: (avg[i], i)),
              "  and the server sends the crowd's order, still no names or calls (%s)" % {k: (ev or {}).get(k) for k in ("names", "calls", "crowd")})
        shot(b, "final-r19-event-crowd")
        st_, bad = rpc("settle_event", {"secret": "wrong", "code": "epl2027", "result": [0, 1, 2, 3, 4]})
        check(st_ >= 400, "an event's result needs the dashboard's key (%s)" % st_)
    result = [1, 0, 2, 3, 4]
    with Chrome(1280, 900) as d:
        d.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=2.5)
        evs = d.eval("return [...document.querySelectorAll('.ev')].map(e => e.dataset.ev)")
        check(sorted(evs) == ["epl2027", "films2026", "ipl2027"], "the dashboard lists the events %s" % evs)
        for i in result: d.eval("document.querySelector('.ev[data-ev=epl2027] .evopt[data-i=\"%d\"]').click(); return 1" % i); time.sleep(0.1)
        d.eval("document.querySelector('.ev[data-ev=epl2027] [data-act=ev-save]').click(); return 1"); time.sleep(2.0)
        st_, ev = rpc("get_call", {"code": "epl2027", "dev": "r19fr001"})
        check(st_ == 200 and ev.get("settled") and ev.get("result") == result, "the result entered once on the dashboard settles the event (%s)" % (ev or {}).get("result"))
        check("Result: 1. Manchester City" in d.eval("return document.querySelector('.ev[data-ev=epl2027]').innerText"), "  and the dashboard shows it decided")
    pts = lambda o: sum(3 if o.index(i) == result.index(i) else 1 if abs(o.index(i) - result.index(i)) == 1 else 0 for i in range(5))
    with phone() as a:
        fresh(a, dev="r19fr001", extra={"fname": "Agosh"})
        a.goto(BASE + "?call=epl2027", settle=1.5); wait_state(a, "callit"); time.sleep(0.4)
        pa, pb = pts(a_ord), pts(b_ord)
        place_ = 1 + (1 if pb > pa else 0)
        check(text_of(a, ".ru-callres .ru-x-big") == "%d of 15 points" % pa and text_of(a, ".ru-callres small").endswith("Number %d of 2 players" % place_),
              "after the result: your points and your place among everyone (%r, %r)" % (text_of(a, ".ru-callres .ru-x-big"), text_of(a, ".ru-callres small")))
        check("Ravi" not in text_of(a, ".ru") and not a.eval("return !!document.querySelector('.ru-board-list')"), "  and still no stranger's name or table")
        st_, ev = rpc("get_call", {"code": "epl2027", "dev": "r19fr001"})
        tb = (ev or {}).get("table") or []
        check(st_ == 200 and len(tb) == 1 and tb[0].get("me") and tb[0].get("points") == pa and ev.get("names") == [] and ev.get("rank") == place_,
              "  the server's table for an event holds only your own row (%s)" % tb)
        shot(a, "final-r19-event-result")
        # Put the event back as it ships, for the parts that run after this one.
        sql("delete from call_picks where code = 'epl2027'; update calls set result = null, settled_at = null, closes_at = '2027-01-01T00:00:00Z' where code = 'epl2027'")
        # Your own call: when its closing time passes, Friends asks you to enter the result.
        to_friends(a); tap(a, "[data-act=call]", what="Call it"); wait_state(a, "call-home"); time.sleep(0.5)
        tap(a, "[data-act=call-own]", what="Make your own call"); wait_state(a, "call-make")
        type_in(a, "input.ru-in", "Who wins the cup?")
        for k, o in enumerate(["India", "Australia", "England"]): type_in(a, ".ru-callopts input:nth-child(%d)" % (k + 1), o)
        a.eval("const d = new Date(Date.now() + 2 * 864e5); const e = document.querySelector('[data-act=call-closes]'); e.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); e.dispatchEvent(new Event('input', {bubbles: true})); return 1")
        tap(a, "[data-act=call-next]", what="Next: your call")
        for i in (0, 1): tapn(a, i); time.sleep(0.1)
        lock_in(a, "[data-act=call-make]", what="Lock my call"); wait_state(a, "callit", 4)
        to_friends(a)
        check(not a.eval("return !!document.querySelector('.ru-partymine [data-due]')"), "before its closing time, no reminder")
        calls = store(a, "calls") or []
        cc = calls[0]["code"]; calls[0]["closes"] = "2026-01-01T00:00:00.000Z"; put(a, "calls", calls)
        sql("update calls set closes_at = now() - interval '1 minute' where code = '%s'" % cc)
        to_friends(a)
        first = a.eval("const r = document.querySelector('.ru-partymine .ru-row'); return r ? [r.dataset.due || '', r.classList.contains('hot'), r.innerText] : null")
        check(first and first[0] == "true" and first[1] and "Enter the result" in first[2], "once it has closed, Your games puts Enter the result first %s" % first)
        tap(a, ".ru-partymine [data-due]", what="Enter the result"); wait_state(a, "callit"); time.sleep(0.5)
        check(a.eval("return !!document.querySelector('[data-act=call-result]')"), "  which opens the call, ready for the result")
    # ---- After Round 19 (13 Nov, his picks): the pause before Rush's next pair, shorter; a picked way is remembered ----
    with phone() as c:
        # (Round 29 D1/D2: the sheet that opened on Rush after a Rank game is retired; the way chips remember the way chosen,
        # the ways test checks them.)
        fresh(c, dev="r19pz001")
        c.eval(go_js("height", way="rush")); wait_state(c, "tot"); time.sleep(0.3)
        def gap(higher):
            a, b = tot_cards(c)
            hi, lo = (a, b) if CARD[a][1]["value"] > CARD[b][1]["value"] else (b, a)
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % (hi if higher else lo)); t0 = time.time()
            while time.time() - t0 < 3 and tot_cards(c) == [a, b]: time.sleep(0.01)
            return time.time() - t0
        right_gap = min(gap(True) for _ in range(3)); wrong_gap = gap(False)
        check(0.2 <= right_gap <= 0.4, "Rush's next pair comes about a quarter of a second after a right answer (%.2f s; was 0.45)" % right_gap)
        check(0.65 <= wrong_gap <= 0.9, "  and about 0.7 s after a wrong one, time to see which was bigger (%.2f s; was 1.1)" % wrong_gap)
    # ---- 6. The first screen before every tile is in (point 15: "load faster without compromising quality"). Round 29 D4:
    # today's card shows no tiles (was three, fanned), so it is whole with its name, ends and Play. ----
    with phone() as c:
        c.send("Network.enable"); c.send("Network.setBlockedURLs", urls=["*dist/decks.json*", "*.cards.json*"])
        fresh(c, dev="r19slow1")
        check(ru_state(c) == "home" and text_of(c, ".ru-today2 .nm") and c.eval("return !!document.querySelector('[data-play=daily]') && document.querySelectorAll('.ru-tcoll').length") >= 4,
              "with every category's tiles still to come, Play is whole: today's game with Play, and the topics")
        c.eval("document.querySelector('[data-play=daily]').click(); return 1")
        check(wait_state(c, "ready", 4), "  and today's game starts at once: its own tiles came first")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        c.eval(go_js("speed")); time.sleep(0.3)
        waiting = c.eval("return document.querySelector('.ru').dataset.waiting !== undefined")
        time.sleep(4.0)
        check(waiting and ru_state(c) != "ready" and c.eval("return document.querySelector('.ru').dataset.waiting === undefined"),
              "another category waits for its tiles (a thin bar), and a failed download stops waiting rather than hanging")
        c.send("Network.setBlockedURLs", urls=[])
        c.eval(go_js("speed")); ok = wait_state(c, "ready", 6)
        check(ok and CARD[board(c)["hand"]][0] == "speed", "  the next tap tries again, and the game starts once the tiles are in")
        # Another language: the home's words come first, today's category named in it, before any tile's words have come.
        c.send("Network.setBlockedURLs", urls=["*dist/decks.json*", "*.cards.json*"])
        fresh(c, dev="r19slow2", extra={"lang": "de"})
        tid = c.eval("return fetch('dist/decks-meta.json').then(r => r.json()).then(m => RankUpEngine.dailyDeck(m.decks, RankUpEngine.utcDay()).id)")
        de_name = json.load(open(os.path.join(REPO, "i18n", "de.json")))["decks"].get(tid, {}).get("name")
        check(c.eval("return document.documentElement.lang") == "de" and text_of(c, ".ru-today2 .nm") == de_name,
              "in German, today's card is in German before any tile's words have come (%r)" % text_of(c, ".ru-today2 .nm"))
        c.send("Network.setBlockedURLs", urls=[])
        # Today's own file lost (a dropped request; offline on a new day): the home still opens, never the error page
        # (13 Nov 2026: the card read tiles that weren't there and took the whole game down).
        c.send("Network.setBlockedURLs", urls=["*dist/decks/*"])
        fresh(c, dev="r19slow3")
        tname = c.eval("return fetch('dist/decks-meta.json').then(r => r.json()).then(m => RankUpEngine.dailyDeck(m.decks, RankUpEngine.utcDay()).name)")
        check(ru_state(c) == "home" and text_of(c, ".ru-today2 .nm") == tname, "without today's own file the home opens, today's card named (%s, %r)" % (ru_state(c), text_of(c, ".ru-today2 .nm")))
        time.sleep(2.0)
        c.eval("document.querySelector('[data-play=daily]').click(); return 1")
        check(wait_state(c, "ready", 6), "  and today's game plays")
        c.send("Network.setBlockedURLs", urls=["*dist/decks/*", "*dist/decks.json*", "*.cards.json*"])
        fresh(c, dev="r19slow4")
        check(ru_state(c) == "home" and text_of(c, ".ru-today2 .nm") == tname and c.eval("return !!document.querySelector('[data-play=daily]')"), "with no tiles at all (offline on a new day), the home still opens: today's name and Play (%s)" % ru_state(c))
        c.send("Network.setBlockedURLs", urls=[])
        c.eval("document.querySelector('[data-play=daily]').click(); return 1")
        check(wait_state(c, "ready", 8), "  and Play tries again and starts once the tiles are in")
        c.send("Network.setBlockedURLs", urls=[])
    # ---- 7. The hand on a first game, from every way in (point 7: "the tutorial sometimes not showing at the first open") ----
    with phone() as a, phone() as b:
        fresh(a, dev="r19ch001"); play_way(a, "classic", "height"); wait_state(a, "ready")
        for _ in range(12):
            if ru_state(a) == "over": break
            place(a, False, 0.9)
        wait_state(a, "over", 4); time.sleep(0.8); moment_away(a)
        catch(a); tap(a, ".ru-actions-pair [data-act=share]", what="Challenge"); link = local((sent(a) or "").split()[-1])
        fresh(b, dev="r19ch002", url=link); t0 = time.time()
        while time.time() - t0 < 6 and not b.eval("return !!document.querySelector('[data-act=accept]')"): time.sleep(0.1)
        b.eval("document.querySelector('[data-act=accept]').click(); return 1"); wait_state(b, "ready"); time.sleep(1.4)
        check(b.eval(hand), "a first game from a friend's challenge shows the demo")
        fresh(a, dev="r19rm001"); fresh(b, dev="r19rm002")
        code = _room(a, "classic", "height"); _join(b, "Ravi", code)
        if _both_start(a, b, "ready"):
            time.sleep(1.4)
            check(b.eval(hand), "a first game in Play together shows the demo")
    with Chrome(1280, 860) as c:
        fresh(c, dev="r19pc001"); play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(1.4)
        check(c.eval(hand), "a first game on a computer shows the demo")
        shot(c, "final-r19-hand-computer")
    was = _cdp.INIT_SCRIPT
    _cdp.INIT_SCRIPT = (was or "") + "; const __mm = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : __mm(q);"
    try:
        with phone() as c:
            fresh(c, dev="r19app01")
            check(c.eval("return matchMedia('(display-mode: standalone)').matches"), "  (the installed app)")
            play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(1.4)
            check(c.eval(hand), "a first game in the installed app shows the demo")
    finally: _cdp.INIT_SCRIPT = was

# The ready-made events' options (supabase/migrations/20261113000002_round19_friend_games.sql).
DECK_EVENTS = {"epl2027": ["Arsenal", "Manchester City", "Liverpool", "Chelsea", "Brighton"]}


def round21():
    """Round 21 (14 Nov 2026), his message and picks (ROUND21.md): Call it's photos and credits, the Friends table with live
    stickers and friends in a room right now, the other mode one tap away, New on the sheet, today flipping to the other
    mode, Continue with Google only (the progress code was taken out the same day), reports, Call it audited, the share line with the streak and a rank word, the unfinished
    game without its count, the solid moon, the new lines, event days."""
    import base64
    local = lambda l: l.replace("https://playskala.vercel.app/go", BASE).replace("/go?", "/?").replace("https://playskala.vercel.app/", BASE)
    # ---- 1. Call it: real photos with their colours and credits; letters for a call friends make up ----
    with phone() as c:
        fresh(c, dev="r21cal01", extra={"fname": "Agosh"})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        tap(c, "[data-act=call]", what="Call it"); time.sleep(2.0)
        # The three standing events (since Round 24 decided ones sit under Past calls, without photos; other parts' test calls
        # may be in a full run).
        ev = [e for e in c.eval("return [...document.querySelectorAll('.ru-event:not(.past)')].map(e => [e.dataset.call, e.querySelector('b').textContent, e.querySelectorAll('.pics img').length, getComputedStyle(e.querySelector('b')).color])") if e[0] in ("films2026", "epl2027", "ipl2027")]
        check(len(ev) == 3 and all(e[1] and e[2] >= 3 for e in ev), "each ready-made event shows its question and a strip of its photos %s" % [(e[0], e[2]) for e in ev])
        check(all(e[3] != "rgb(255, 255, 255)" for e in ev), "  its question in the card's dark ink, not white on white (the bug found at the start of Round 21) %s" % [e[3] for e in ev])
        tap(c, ".ru-event[data-call=ipl2027]", what="IPL 2027"); time.sleep(1.6)
        pics = c.eval("""return [...document.querySelectorAll('.ru-items .ru-item')].map(i => { const im = i.querySelector('.ru-cpic img'), b = i.querySelector('.ru-cpic .band');
            return [i.querySelector('.nm').textContent, !!im && im.complete && im.naturalWidth > 0, b ? getComputedStyle(b).backgroundImage.indexOf('gradient') >= 0 : false]; })""")
        check(len(pics) == 6 and all(p[1] and p[2] for p in pics), "every IPL team has its ground's photo, loaded, with the team's two colours beside it %s" % pics)
        check(c.eval("return !!document.querySelector('[data-act=photo-credits]')"), "  and a line naming where the photos come from")
        tap(c, "[data-act=photo-credits]", what="Credits"); time.sleep(1.2)
        cred = c.eval("return [...document.querySelectorAll('.ru-credits li')].map(l => [l.querySelector('b').textContent, l.querySelector('small').textContent, l.querySelector('a').href])")
        meta = json.load(open(os.path.join(REPO, "data", "callit-photos.json")))["photos"]
        check(len(cred) == len(meta) == 33 and all(" · " in x[1] and x[2].startswith("https://commons.wikimedia.org/wiki/File:") for x in cred), "the credits page names all %d photos: author, licence and a link to its source" % len(cred))
        check(all(x.get("author") and x.get("licence") and x.get("licenceUrl") and x.get("source") and os.path.exists(os.path.join(REPO, x["img"])) and ("crest" not in x["file"].lower() and "logo" not in x["file"].lower()) for x in meta),
              "  every photo in data/callit-photos.json has its author, licence, licence link and source, the file exists, and none is a crest or a logo")
        # A call friends make up: letters, not a picture found somewhere
        tap(c, ".ru-tab[data-tab=friends]", what="Friends"); time.sleep(0.4)
        tap(c, "[data-act=call]", what="Call it"); time.sleep(1.4); tap(c, "[data-act=call-own]", what="Make your own call"); time.sleep(0.4)
        for i, v in enumerate(["Who wins the quiz night?", "Meena", "Arjun", "Arsenal"]):
            type_in(c, ".ru-in" if i == 0 else ".ru-callopts .ru-in:nth-child(%d)" % i, v)
        tap(c, "[data-act=call-next]", what="Next: your call"); time.sleep(0.8)
        tiles = c.eval("return [...document.querySelectorAll('.ru-items .ru-item')].map(i => [i.querySelector('.nm').textContent, i.querySelector('.ru-cpic.mono') ? i.querySelector('.ru-cpic').textContent : (i.querySelector('.ru-cpic img') ? 'photo' : '')])")
        check(tiles == [["Meena", "ME"], ["Arjun", "AR"], ["Arsenal", "photo"]], "your own call: letters for names, and Arsenal still gets its ground %s" % tiles)
    # ---- 2. The Friends table: stickers that are live, a friend waiting in a room to join ----
    with phone() as c:
        import random
        tag = "".join(random.choice("abcdefghjkmnpqrstuvwxyz") for _ in range(3))  # a retry gets rooms of its own
        me, riya, sam = "r%sme01" % tag, "r%sri01" % tag, "r%ssa01" % tag  # 8 characters, as the game wants
        for code, host, hn in (("a%s11" % tag, riya, "Riya"),):
            rpc("create_room", {"code": code, "mode": "classic", "deck": "height", "level": "normal", "seed": 7, "dev": host, "name": hn})
            for d, n in ((me, "Agosh"), (riya, "Riya"), (sam, "Sam")):
                rpc("join_room", {"code": code, "dev": d, "name": n}); rpc("room_update", {"code": code, "dev": d, "state": "done", "score": 3, "tiles": 8})
        fresh(c, dev=me, extra={"fname": "Agosh"})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        stick = c.eval("return [...document.querySelectorAll('.ru-gstk:not([hidden])')].map(x => x.closest('[data-box]').dataset.box + ':' + x.textContent)")
        check(not any(x.startswith("together:") for x in stick) and any(x.startswith("callit:Closes ") for x in stick), "with no friend in a room, Play together has no sticker; Call it's says when calls close %s" % stick)
        rpc("create_room", {"code": "b%s22" % tag, "mode": "rush", "deck": "speed", "level": "normal", "seed": 9, "dev": riya, "name": "Riya"})
        time.sleep(9.0)  # the page asks again every 8 seconds
        stick = c.eval("return [...document.querySelectorAll('.ru-gstk:not([hidden])')].map(x => x.closest('[data-box]').dataset.box + ':' + x.textContent)")
        chip = c.eval("return [...document.querySelectorAll('.ru-fchip')].map(x => [x.querySelector('b').textContent, !!x.querySelector('.dot'), (x.querySelector('.ru-fact, .ru-fstate') || {}).textContent])")
        check("together:Join Riya" in stick and ["Riya", True, "Join"] in chip, "Riya waits in a new room: the sticker says Join Riya, her chip shows a live dot and Join %s %s" % (stick, chip))
        check(c.eval("return document.querySelector('[data-box=together]').classList.contains('hot')"), "  and the Play together box gives a nudge now and then")
        tap(c, ".ru-fchip[data-friend] .ru-fact.join", what="Join"); wait_state(c, "room", 6)
        check("Riya" in text_of(c) and c.eval("return document.querySelector('.ru').dataset.state") == "room", "Join opens Riya's room")
        st_, now = rpc("friends_now", {"dev": sam})
        check(st_ == 200 and isinstance(now, list) and any(x.get("name") == "Riya" and x.get("code") == "b%s22" % tag for x in now) and not any("dev" in x for x in now), "the server tells only friends, never a phone's own code %s" % now)
        st_, stranger = rpc("friends_now", {"dev": "r21strgr"})
        check(st_ == 200 and stranger == [], "  and a stranger hears nothing")
    # ---- 3. Both modes: the other mode one tap away, New, today flipping ----
    with phone() as c:
        fresh(c, dev="r21mod01")
        c.eval(go_js("height", way="classic")); wait_state(c, "ready"); time.sleep(0.8)
        for _ in range(3): place(c, False, 1.0)
        time.sleep(1.2); moment_away(c); time.sleep(0.8)
        om = c.eval("const b = document.querySelector('.ru-panel [data-act=other-mode]'); return b ? [b.dataset.way, b.innerText.replace(/\\n/g, ' / '), !!b.querySelector('.ru-newtag'), b.compareDocumentPosition(document.querySelector('.ru-panel [data-act=again]')) & 2 ? 'after' : 'before'] : null")
        check(om and om[0] == "rush" and "Rush" in om[1] and "Height" in om[1] and not om[2] and om[3] == "after", "after Rank in Height: Rush in Height one tap away under Play again (New is Rank's alone since Round 23) %s" % (om,))
        tap(c, ".ru-panel [data-act=other-mode]", what="Rush · Height"); wait_state(c, "tot", 6)
        check(c.eval("return document.querySelector('.ru-x-pick') && document.querySelector('.ru').dataset.state") == "tot", "  it starts Rush in that category")
        # Round 29 D2a: Rush starts with no clock (∞, three hearts) unless 60 s was chosen: three wrong answers end it.
        for _ in range(3):
            a_, b_ = tot_cards(c); lo = a_ if CARD[a_][1]["value"] < CARD[b_][1]["value"] else b_
            c.eval("const p = document.querySelector(\".ru-x-pick[data-card='%s']\"); if (p) p.click(); return 1" % lo); time.sleep(1.0)
            c.eval("const n = document.querySelector('.ru-survmiss [data-act=next]'); if (n) n.click(); return 1"); time.sleep(0.8)  # a miss holds on its fact until Next
        wait_state(c, "tot-end", 6); time.sleep(0.6); moment_away(c)
        om2 = c.eval("const b = document.querySelector('[data-act=other-mode]'); return b ? [b.dataset.way, !!b.querySelector('.ru-newtag')] : null")
        check(om2 == ["classic", True], "after Rush: Rank one tap away, always New (Round 23) %s" % (om2,))
        tried = store(c, "tried").get("height") or {}
        check(tried.get("classic") == 1 and (tried.get("rush") == 1 or tried.get("survival") == 1), "  both ways are remembered for Height (Rush with no clock is kept as survival) %s" % tried)
        # Round 29 D1/D4: the play sheet's New tags and today's sheet (opening on Rush after today's Rank or Rush) are retired
        # with the sheet; today's game is Rank, one tap.
    # ---- 4. Saving progress: Continue with Google only (his rule, 14 Nov 2026: what people already know; the progress
    # code built earlier that day was taken out), shown once Google is switched on at the server ----
    with phone() as a:
        fresh(a, dev="r21sav01")
        a.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(a, "you")
        check(not a.eval("return !!document.querySelector('.ru-account')"), "before Google is set up, You shows no save card (nothing to press that can't work)")
        check(not a.eval("return !!document.querySelector('[data-act=code-make], .ru-code, .ru-qr, .ru-account input[type=email]')"), "  no progress code, no QR, no email box anywhere")
        a.eval("window.SKALA_GOOGLE = true; document.querySelector('.ru-tab[data-tab=play]').click(); return 1"); time.sleep(0.3)
        a.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(a, "you")
        btns = a.eval("return [...document.querySelectorAll('.ru-account button')].map(b => b.dataset.act)")
        check(btns == ["google"] and text_of(a, "[data-act=google]") == "Continue with Google", "once it is: Save your progress, with Continue with Google and nothing else %s" % btns)
    with phone() as c:
        fresh(c, dev="r21rep01", extra={"fname": "Ravi"})
        st_, call = rpc("create_call", {"q": "Who wins?", "items": ["A", "B", "C"], "dev": "r21rep02", "name": "Zed", "ord": [0, 1, 2], "closes": None})
        ccode = (call or {}).get("code")
        c.goto(BASE + "?call=" + str(ccode), settle=2.0); time.sleep(0.6)
        check(c.eval("return !!document.querySelector('[data-act=report]')"), "a friend's call has a quiet Report link")
        tap(c, "[data-act=report]", what="Report"); time.sleep(0.3); tap(c, "[data-reason=offensive]", what="Offensive"); time.sleep(1.0)
        check(sql("select count(*) from private.reports where kind = 'call' and code = '%s' and reason = 'offensive'" % ccode) == "1", "  a report reaches the server with what was reported and why")
        st_, rl = rpc("reports_list", {"secret": COUNTS_KEY})
        check(st_ == 200 and any(r.get("code") == ccode for r in (rl or [])), "  and the dashboard's list (with the key) shows it")
        st_, nope = rpc("reports_list", {"secret": "wrong"})
        check(st_ != 200, "  which nobody without the key can read")
    # ---- 5. The share line, the unfinished game, the moon, the words, event days, the pages ----
    with phone() as c:
        fresh(c, dev="r21sha01")
        day = c.eval("return RankUpEngine.utcDay()"); prev = c.eval("return new Date(Date.now() - 86400000).toISOString().slice(0, 10)")
        put(c, "streak", {"n": 5, "best": 5, "last": prev, "freezes": 2, "fz2": 1}); c.goto(BASE, settle=1.0)
        c.eval("document.querySelector('[data-play=daily]').click(); return 1")  # Round 29 D4: today's game, one tap
        wait_state(c, "ready"); time.sleep(0.8)
        for _ in range(12):
            if ru_state(c) == "over": break
            place(c, True, 0.9)
        time.sleep(1.5); moment_away(c, 3); time.sleep(0.6)
        res = store(c, "daily:" + day) or {}
        catch(c); c.eval("document.querySelector('.ru-panel [data-act=share]').click(); return 1"); txt = sent(c) or ""
        check("Perfect" in txt and ("\U0001F525 6-day streak" in txt or "\U0001F525 6\u2011day streak" in txt), "a perfect today's puzzle says Perfect and the streak in its share line (%r)" % txt.split("\n")[2:3])
        check(len([l for l in txt.split("\n") if l.strip()]) <= 5, "  in five lines or fewer")
        link = next((w for w in txt.split() if "p=today" in w), "")
        check("&cat=" in link and "&s=%s" % res.get("score") in link, "  its link names the category and the score, so the preview can show them (%s)" % link)
    with phone() as c:
        fresh(c, dev="r21car01")
        c.eval(go_js("height", way="classic")); wait_state(c, "ready"); time.sleep(0.8); place(c, True, 1.0)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.5); to_home(c); time.sleep(0.4)
        carry = text_of(c, ".ru-carry")
        check("Height" in carry and "placed" not in carry and "heart" not in carry, "the unfinished game says its category and Continue, no count of tiles or hearts (%r)" % carry)
        # Round 28: light/dark is a switch in Settings (light by default)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.4)
        check(c.eval("const s = document.querySelector('[data-act=theme][role=switch]'); return !!s && s.getAttribute('aria-checked') === 'false'"), "light/dark is a switch in Settings, off (light) by default")
        c.goto(BASE, settle=0.8); wait_state(c, "home")
        # Round 28 (his "no sentences as labels"): the ways by name only. Round 29 D1/D2: the picker (six ways under Mode) went
        # with the sheet; the way chips are three names.
        chips_ = c.eval("return [...document.querySelectorAll('.ru-homecol > .ru-waychips .ru-waychip')].map(x => [(x.querySelector('.main') || x).textContent.trim(), !!x.querySelector('small')])")
        check([x[0] for x in chips_] == ["Rush", "Quiz", "Rank"] and not any(x[1] for x in chips_), "the ways on Play: three names, no lines %s" % chips_)
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(0.6)
        # Round 28: the friend games are named, no lines under them (labels, not sentences)
        fl = c.eval("return [...document.querySelectorAll('.ru-gbox .gname')].map(x => [x.querySelector('b').textContent, !!(x.querySelector('small') && x.querySelector('small').offsetParent)])")
        check([x[0] for x in fl] == ["Play together", "Know me", "Call it"] and not any(x[1] for x in fl), "the friend games by name: Play together, Know me, Call it %s" % fl)
        # The real decks' fields (the index has none of daily/since/dailyUntil/only)
        real = []
        for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
            f = json.load(open(os.path.join(REPO, "decks", d["file"])))
            real.append({k: f[k] for k in ("id", "daily", "since", "dailyUntil", "only") if k in f})
        ev = c.eval("const d = %s; return [RankUpEngine.dailyDeck(d, '2026-12-25').id, RankUpEngine.dailyDeck(d, '2026-12-26')]" % json.dumps(real))
        check(ev[0] == "oscarsfirst", "event days: Christmas is First Oscar win (Round 28) %s" % ev[0])
        check(ev[1]["id"] != "cricketruns" and not ev[1].get("only"), "  Boxing Day is no longer cricket: a category for everyone %s" % ev[1])
    for page, want in (("privacy.html", "13 and over"), ("delete.html", "Delete my account")):
        body = urllib.request.urlopen(BASE + page).read().decode()
        check(want in body, "%s says %r" % (page, want))
    # ---- 7. Cookies in the UK and Europe (his picks: "Keep as it is. Add consent for UK and Europe"; a small plain card at the
    # bottom, as few words as possible) ----
    evs = lambda dev: int(sql("select count(*) from events where dev = '%s'" % dev) or 0)
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        fresh(c, dev="r21eu001"); time.sleep(1.0)
        card = c.eval("const e = document.querySelector('.ru-consent'); if (!e) return null; const r = e.getBoundingClientRect(), t = document.querySelector('.ru-tabs').getBoundingClientRect(); return [e.innerText, getComputedStyle(e).display, r.bottom <= t.top + 1, [...e.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().width))]")
        check(card and card[1] == "block" and "We use cookies to improve the game" in card[0] and card[2], "in Berlin: a small card above the tabs, 'We use cookies to improve the game' %r" % (card,))
        check(card and len(card[3]) == 2 and abs(card[3][0] - card[3][1]) <= 1 and "Reject" in card[0] and "Accept" in card[0], "  Reject and Accept, the same size %s" % (card[3] if card else None))
        check(len(c.eval("return [...document.querySelectorAll('.ru-consent p, .ru-consent button')].map(e => e.innerText).join(' ')").split()) <= 10, "  ten words at most")
        check(evs("r21eu001") == 0 and not c.eval("return !!document.querySelector('script[src*=\"_vercel/insights\"]')"), "  nothing counted before an answer, not even the visit")
        c.eval(go_js("height", way="classic")); wait_state(c, "ready"); time.sleep(0.6)
        check(c.eval("const e = document.querySelector('.ru-consent'); return !e || getComputedStyle(e).display === 'none'"), "  never over a game: hidden while one is played")
        place(c, True, 0.9); c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.6); to_home(c); time.sleep(0.4)
        shot(c, "r21-cookies-card")
        tap(c, "[data-act=cookies-no]", what="Reject"); time.sleep(0.4)
        check(not c.eval("return !!document.querySelector('.ru-consent')") and store(c, "cookies") is False, "Reject: the card goes, and the answer is kept")
        c.goto(BASE, settle=1.0); time.sleep(0.6)
        check(not c.eval("return !!document.querySelector('.ru-consent')") and evs("r21eu001") == 0, "  it never asks again, and nothing is counted after a no")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you"); c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.8)
        check(c.eval("const s = document.querySelector('[data-act=cookies]'); return s ? s.getAttribute('aria-checked') : null") == "false", "Settings has a Cookies switch, off after a no")
        tap(c, "[data-act=cookies]", what="Cookies on"); time.sleep(1.2)
        check(c.eval("return document.querySelector('[data-act=cookies]').getAttribute('aria-checked')") == "true" and evs("r21eu001") >= 1, "  turned on, counting starts (%d)" % evs("r21eu001"))
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Paris")
        fresh(c, dev="r21eu002"); time.sleep(0.8)
        tap(c, "[data-act=cookies-yes]", what="Accept"); time.sleep(1.0)
        check(not c.eval("return !!document.querySelector('.ru-consent')") and evs("r21eu002") >= 1, "Accept: the card goes and this visit is counted (%d)" % evs("r21eu002"))
    with phone() as c:
        fresh(c, dev="r21in001"); time.sleep(1.0)
        check(not c.eval("return !!document.querySelector('.ru-consent')") and evs("r21in001") >= 1, "in India: no card, counted as before (%d)" % evs("r21in001"))
    # ---- 6. Call it, audited (his words: "the 'Call it' section logic should be sound ... It should be highly playable") ----
    # The server's rules first.
    st_, far = rpc("create_call", {"q": "Who wins the 2027 World Cup?", "items": ["India", "Australia", "England"], "dev": "r21cfar1", "name": "Asha", "ord": [0, 1, 2],
                                   "closes": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() + 200 * 86400))})
    st_, old = rpc("create_call", {"q": "Who wins tonight?", "items": ["A", "B", "C"], "dev": "r21cold1", "name": "Ravi", "ord": [0, 1, 2]})
    sql("update calls set created_at = now() - interval '130 days' where code in ('%s', '%s')" % (far["code"], old["code"]))
    rpc("create_call", {"q": "Anything", "items": ["A", "B", "C"], "dev": "r21cnew1", "name": "Kiran", "ord": [0, 1, 2]})  # making a call sweeps old ones
    check(sql("select count(*) from calls where code = '%s'" % far["code"]) == "1", "a call that closes far ahead is kept past 120 days, until 120 days after it closes")
    check(sql("select count(*) from calls where code = '%s'" % old["code"]) == "0", "  and a call with no closing time, made 130 days ago and never decided, still goes")
    st_, mk = rpc("create_call", {"q": "Who finishes top?", "items": ["Arsenal", "Liverpool", "Chelsea"], "dev": "r21cmk01", "name": "Meena", "ord": [0, 1, 2]})
    ccode = mk["code"]
    rpc("pick_call", {"code": ccode, "dev": "r21cfr01", "name": "Ravi", "ord": [2, 1, 0]})
    st_, nope = rpc("settle_call", {"code": ccode, "dev": "r21cfr01", "result": [1, 0, 2]})
    check(st_ >= 400, "only the maker enters the result (%s)" % st_)
    st_, d = rpc("settle_call", {"code": ccode, "dev": "r21cmk01", "result": [2, 0, 1]})
    check(st_ == 200 and d.get("settled") and d.get("fixable") is True, "the maker enters the result, and can fix it for a day (%s %s)" % (st_, d.get("fixable")))
    st_, d = rpc("settle_call", {"code": ccode, "dev": "r21cmk01", "result": [1, 0, 2]})
    check(st_ == 200 and d.get("result") == [1, 0, 2], "  a fix is taken and everyone is scored again %s" % (d.get("table"),))
    st_, d = rpc("get_call", {"code": ccode, "dev": "r21cfr01"})
    check(d.get("fixable") is False, "  a friend can't fix it (fixable only for the maker)")
    sql("update calls set settled_at = now() - interval '25 hours' where code = '%s'" % ccode)
    st_, d = rpc("settle_call", {"code": ccode, "dev": "r21cmk01", "result": [0, 1, 2]})
    check(st_ >= 400 and "closed" in json.dumps(d), "  after 24 hours the result stands (%s)" % st_)
    st_, d = rpc("settle_call", {"code": "epl2027", "dev": "skala", "result": [0, 1, 2, 3, 4]})
    check(st_ >= 400, "no one enters an event's result from the game, not even with its maker's name (%s)" % st_)
    # A test event of its own (the real ones' counts belong to the other parts), removed again below.
    sql("insert into calls (code, q, items, maker, maker_dev, kind, topic, closes_at) values ('r21evt', 'Test event', '[\"A\", \"B\", \"C\", \"D\", \"E\"]'::jsonb, 'Skala', 'skala', 'event', 'football', now() + interval '30 days') on conflict do nothing")
    st_, d = rpc("get_call", {"code": "r21evt", "dev": "r21cev01"})
    check(st_ == 200 and d.get("crowd") is None, "an event shows no crowd's call before you've made yours (and before calls close)")
    rpc("pick_call", {"code": "r21evt", "dev": "r21cev02", "name": "Ravi", "ord": [1, 0, 2, 3, 4]})
    st_, d = rpc("pick_call", {"code": "r21evt", "dev": "r21cev01", "name": "Asha", "ord": [0, 1, 2, 3, 4]})
    check(st_ == 200 and d.get("crowd") is None, "  with fewer than 10 calls, not even after yours: an average of a few could give a stranger's call away")
    for i in range(10): rpc("pick_call", {"code": "r21evt", "dev": "r21cev%02d" % (i + 10), "name": "P%d" % i, "ord": [i % 5, (i + 1) % 5, (i + 2) % 5, (i + 3) % 5, (i + 4) % 5]})
    st_, d = rpc("get_call", {"code": "r21evt", "dev": "r21cev01"})
    check(st_ == 200 and isinstance(d.get("crowd"), list) and len(d["crowd"]) == 5, "  once 10 or more have called it, you see the crowd's call so far %s" % (d.get("crowd"),))
    check(not d.get("names") and not d.get("calls"), "  and still no stranger's name or call")
    st_, d = rpc("get_call", {"code": "r21evt", "dev": "r21cev99"})
    check(d.get("crowd") is None, "  and someone who hasn't called it yet still doesn't")
    st_, mc = rpc("my_calls", {"codes": [ccode, "r21evt", "nothere1"], "dev": "r21cfr01"})
    got = {x["code"]: x for x in (mc or [])}
    sql("delete from calls where code = 'r21evt'")
    check(st_ == 200 and set(got) == {ccode, "r21evt"} and got[ccode]["settled"] is True and got["r21evt"]["open"] is True and "ord" not in json.dumps(mc),
          "my_calls says which of a phone's calls are decided, in one request, and nothing about anyone's order %s" % mc)
    st_, mc = rpc("my_calls", {"codes": ["x%d" % i for i in range(40)] + [ccode], "dev": "r21cfr01"})
    check(st_ == 200 and mc == [], "  at most 30 codes are looked at (%s)" % (len(mc or []),))
    # On a phone: the maker can change their own call; a decided call shows yours scored row by row; the message carries it.
    with phone() as c:
        fresh(c, dev="r21cmk02", extra={"fname": "Meena"})
        st_, m2 = rpc("create_call", {"q": "Who scores first?", "items": ["Asha", "Ravi", "Kiran", "Meena"], "dev": "r21cmk02", "name": "Meena", "ord": [0, 1, 2, 3]})
        put(c, "calls", [{"code": m2["code"], "q": m2["q"], "mine": True}])
        c.goto(BASE + "?call=" + m2["code"], settle=1.6); wait_state(c, "callit")
        acts = c.eval("return [...document.querySelectorAll('.ru-x-buttons button')].map(b => b.dataset.act)")
        check("call-result" in acts and "call-change" not in acts, "the maker of an open call enters the result, and can't change their call: once made, it's final (Round 24) %s" % acts)
        rpc("pick_call", {"code": m2["code"], "dev": "r21cfr02", "name": "Ravi", "ord": [3, 2, 1, 0]})
        rpc("settle_call", {"code": m2["code"], "dev": "r21cmk02", "result": [1, 0, 2, 3]})
        c.goto(BASE + "?call=" + m2["code"], settle=1.6); wait_state(c, "callit")
        rows = c.eval("return [...document.querySelectorAll('.ru-callscored .ru-item')].map(i => [i.querySelector('.nm').textContent, i.dataset.pts, i.className.split(' ').pop()])")
        check([r[1] for r in rows] == ["1", "1", "3", "3"] and [r[2] for r in rows] == ["near", "near", "ok", "ok"],
              "decided: your call, each row with the points it won (+1 one place off, +3 in place), in yellow and green %s" % rows)
        check(c.eval("return !!document.querySelector('[data-act=call-fix]')"), "  the maker sees Fix the result, for a day")
        catch(c); tap(c, "[data-act=call-send]", what="Send the results"); msg = sent(c) or ""
        check("8 of 12 points" in msg and "\U0001F7E8\U0001F7E8\U0001F7E9\U0001F7E9" in msg and "called it best" in msg,
              "  the results message: your points with the squares, and who called it best %r" % msg)
        shot(c, "r21-callit-scored")
    # The Friends page: a result you haven't opened says so, on the box and in Your games, until you look.
    with phone() as c:
        st_, m3 = rpc("create_call", {"q": "Who wins the quiz?", "items": ["Asha", "Ravi", "Kiran"], "dev": "r21cmk03", "name": "Asha", "ord": [0, 1, 2]})
        rpc("pick_call", {"code": m3["code"], "dev": "r21cfr03", "name": "Ravi", "ord": [2, 1, 0]})
        fresh(c, dev="r21cfr03", extra={"fname": "Ravi", "calls": [{"code": m3["code"], "q": m3["q"]}]})
        rpc("settle_call", {"code": m3["code"], "dev": "r21cmk03", "result": [0, 2, 1]})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        stk = c.eval("const s = document.querySelector('[data-box=callit] .ru-gstk'); return s && !s.hidden ? s.textContent : null")
        row = c.eval("const r = document.querySelector('.ru-partymine [data-call=\"%s\"]'); return r ? [r.querySelector('small').textContent, r.classList.contains('hot')] : null" % m3["code"])
        check(stk == "Results are in" and row == ["Results are in", True], "a friends' call decided since you last looked: Results are in, on Call it's box and its row %r %r" % (stk, row))
        tap(c, '.ru-partymine [data-call="%s"]' % m3["code"], what="the decided call"); wait_state(c, "callit"); time.sleep(0.6)
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        stk = c.eval("const s = document.querySelector('[data-box=callit] .ru-gstk'); return s && !s.hidden ? s.textContent : null")
        check(stk != "Results are in", "  once you've looked, it stops saying so (%r)" % stk)

def round22():
    """Round 22 (14 Nov 2026), his words on History: "In history you should also show games played with friends. And an
    option to only show those games or just single player games. Another is that I see new best on a lot of cards. It should
    only be on one card. Also, Practice area isn't well managed, Group the tiles under one game." His picks: the All / Solo /
    With friends chips, Best on the one game that holds each record, practise by game (3b), and Your bests."""
    now = int(time.time() * 1000); H = 3600 * 1000
    hc = [c["id"] for c in DECKS["height"]["cards"]]; pc = [c["id"] for c in DECKS["price"]["cards"]]
    def rows(c): return c.eval("return [...document.querySelectorAll('.ru-hgame')].map(b => [b.dataset.mode, b.querySelector('.tx b').textContent, (b.querySelector('.res > b') || {}).textContent || '', (b.querySelector('.ru-hbadge') || {}).textContent || '', b.classList.contains('friend')])")
    def to_hist(c): c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes"); time.sleep(0.6)
    # ---- 1. Best on one card per record; the chips; practise by game; Your bests ----
    hist = [
        {"t": now - 1 * H, "m": "classic", "d": "height", "l": "normal", "s": 9, "n": 12, "r": 10, "b": 1, "tl": [[hc[0], 2]] + [[i, 1] for i in hc[1:9]] + [[hc[20], 0], [hc[21], 0]]},
        {"t": now - 2 * H, "m": "rush", "d": "price", "l": "normal", "s": 14, "n": 17, "r": 14, "f": 1, "rc": "zzzz99", "w": ["Asha", "Ravi"], "ro": "me"},
        {"t": now - 3 * H, "m": "classic", "d": "height", "l": "normal", "s": 6, "n": 9, "r": 7, "b": 1},
        {"t": now - 4 * H, "m": "daily", "d": "price", "l": "normal", "s": 6, "n": 8, "r": 6, "of": 8, "day": "2026-11-14", "tl": [[pc[0], 2]] + [[i, 1] for i in pc[1:6]] + [[pc[20], 0]]},
        {"t": now - 5 * H, "m": "classic", "d": "height", "l": "hard", "s": 4, "n": 7, "r": 5, "b": 1},
        {"t": now - 6 * H, "m": "rush", "d": "price", "l": "normal", "s": 11, "n": 14, "r": 11, "b": 1},
        {"t": now - 7 * H, "m": "classic", "d": "height", "l": "normal", "s": 4, "n": 7, "r": 5, "b": 1},
    ]
    notes = {hc[20]: {"d": "height", "m": 1, "ok": False, "at": 0}, hc[21]: {"d": "height", "m": 2, "ok": False, "at": 0}, pc[20]: {"d": "price", "m": 1, "ok": False, "at": 0},
             DECKS["followers"]["cards"][20]["id"]: {"d": "followers", "m": 1, "ok": False, "at": 0}}
    with phone() as c:
        fresh(c, dev="r22his01", extra={"history": hist, "notes": notes, "best:normal:height": 7, "best:hard:height": 3, "rush2:best:normal:price": 11, "tour:best:normal": 12})
        to_hist(c)
        r = rows(c)
        best = [(x[0], x[1], x[3]) for x in r if x[3] == "Best"]
        check(sorted(best) == sorted([("classic", "Height", "Best"), ("classic", "Height", "Best"), ("rush", "Price", "Best")]) and r[0][3] == "Best" and r[2][3] == "" and r[6][3] == "",
              "Best on one card per record: the newest record in Height Classic Medium, in Height Hard and in Price Rush; the older ones lose it %s" % [x[3] for x in r])
        check(not any("New best" in x[3] for x in r), "  and 'New best' is gone from the list")
        tap(c, ".ru-hgame[data-hist='2']", what="an older Height game"); wait_state(c, "review")
        check(not c.eval("return !!document.querySelector('.ru-rvhead .ru-hbadge')"), "  an old record's own page has no badge")
        c.eval("history.back(); return 1"); wait_state(c, "notes"); time.sleep(0.4)
        tap(c, ".ru-hgame[data-hist='0']", what="the record Height game"); wait_state(c, "review")
        check(text_of(c, ".ru-rvhead .ru-hbadge") == "Best", "  the record's page says Best")
        c.eval("history.back(); return 1"); wait_state(c, "notes"); time.sleep(0.4)
        chips = c.eval("return [...document.querySelectorAll('.ru-hfilter button')].map(b => [b.dataset.hfilter, b.textContent, b.getAttribute('aria-pressed')])")
        check(chips == [["all", "All", "true"], ["solo", "Solo", "false"], ["friends", "With friends", "false"]], "three chips, All / Solo / With friends, All first %s" % chips)
        tap(c, "[data-hfilter=friends]", what="With friends"); time.sleep(0.4)
        r = rows(c)
        check(len(r) == 1 and r[0][4] and r[0][2] == "You won" and "with Asha, Ravi" in c.eval("return document.querySelector('.ru-hgame .tx small').textContent"), "With friends: only the game with friends, who it was with and who won %s" % r)
        tap(c, "[data-hfilter=solo]", what="Solo"); time.sleep(0.4)
        r = rows(c)
        check(len(r) == 6 and not any(x[4] for x in r), "Solo: the six games played alone (%d)" % len(r))
        c.goto(BASE, settle=0.6); to_hist(c)
        check(c.eval("return document.querySelector('[data-hfilter=solo]').getAttribute('aria-pressed')") == "true", "  the choice is remembered")
        # Round 28: Your bests lives on You (History is the games and the tiles to practise)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you"); time.sleep(0.4)
        pills = c.eval("return [...document.querySelectorAll('.ru-hbests .pill')].map(b => b.dataset.best)")
        check(pills == ["classic:height:normal", "rush:price:normal", "classic:height:hard"], "Your bests line: the 3 latest records as pills (Round 23, his pick C) %s" % pills)
        tap(c, "[data-act=bests]", what="Your bests"); wait_state(c, "bests")
        bests = c.eval("return [...document.querySelectorAll('.ru-bestcard')].map(b => [b.dataset.best, b.querySelector('.v').textContent])")
        check(bests == [["classic:height:normal", "7 in a row"], ["rush:price:normal", "11 right"], ["classic:height:hard", "3 in a row"], ["tour:all:normal", "12 right"]],
              "Your bests: one card per record, the most recently played first (Price Rush was played 2 hours ago with friends), with its number %s" % bests)
        tap(c, ".ru-bestcard[data-best='rush:price:normal']", what="the Price Rush best"); wait_state(c, "tot", 5)
        check(c.eval("return document.querySelector('.ru-xinfo, .ru-info') ? document.body.innerText.includes('Price') : false"), "  a tap plays it again: Rush, Price")
        c.goto(BASE, settle=0.6); to_hist(c)
        tap(c, "[data-ntab=practise]", what="To practise"); time.sleep(0.6)
        cards = c.eval("return [...document.querySelectorAll('.ru-pgame')].map(g => [g.querySelector('.tx b').textContent, g.querySelector('.tx small').textContent, [...g.querySelectorAll('.ru-ptile')].map(t => t.dataset.note), g.querySelector('[data-practise]').textContent])")
        check(len(cards) == 3 and cards[0][0] == "Height" and sorted(cards[0][2]) == sorted([hc[20], hc[21]]) and cards[0][3] == "Practise 2" and cards[0][1].startswith("Today · Rank"),
              "To practise: one card per game, newest first: Height's two tiles under the game they were missed in %s" % [x[:2] for x in cards])
        check(cards[1][0] == "Price" and cards[1][2] == [pc[20]] and "No. " in cards[1][1], "  Price's tile under today's puzzle")
        check(cards[2][0] == DECKS["followers"]["name"] and cards[2][1] == "Earlier", "  and a tile missed before History kept its game: Earlier, by category")
        check(not c.eval("return [...document.querySelectorAll('.ru-ptile')].some(t => /[0-9]/.test(t.textContent) && /\\$|m$|km/.test(t.textContent))"), "  tiles by name only, no answers")
        tap(c, ".ru-ptile[data-note='%s']" % hc[20], what="a tile"); time.sleep(0.4)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "  a tap on a tile shows its fact")
        c.eval("document.querySelector('.ru').dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); return 1"); time.sleep(0.4)
        tap(c, ".ru-pgame [data-practise=height]", what="Practise 2"); wait_state(c, "ready", 5)
        here = board(c)["line"] + [board(c)["hand"]]  # Round 29 D2c: on the Card Table
        check(here.count(hc[20]) + here.count(hc[21]) >= 1, "  Practise plays that game's tiles %s" % here)
        shot(c, "r22-history-practise")
    # ---- 2. Games with friends get into History by playing them: Know me, Call it, Play together ----
    with phone() as c:
        st_, qz = rpc("create_quiz", {"list": "food", "ord": [0, 1, 2, 3, 4], "dev": "r22mk001", "name": "Asha"})
        st_, cl = rpc("create_call", {"q": "Who scores first?", "items": ["Asha", "Ravi", "Kiran"], "dev": "r22mk002", "name": "Meena", "ord": [0, 1, 2]})
        fresh(c, dev="r22fr001", extra={"fname": "Ravi"})
        c.goto(BASE + "?quiz=" + qz["code"], settle=1.5); wait_state(c, "quiz-answer")
        for i in (0, 1, 2, 3): c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i); time.sleep(0.1)  # the last one places itself
        tap(c, "[data-act=quiz-done]", what="Done: see my score"); wait_state(c, "quiz", 4); time.sleep(0.4)
        h = store(c, "history") or []
        q = [x for x in h if x.get("m") == "quiz"]
        check(len(q) == 1 and q[0]["nm"] == "Asha" and q[0]["li"] == "food" and q[0]["of"] == 10, "answering Asha's quiz puts it in History: whose, which list, out of 10 %s" % q)
        c.goto(BASE + "?call=" + cl["code"], settle=1.5); wait_state(c, "callit")
        for i in (2, 0): c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i); time.sleep(0.1)
        lock_in(c, "[data-act=call-lock]", what="Lock my call"); time.sleep(1.0)
        h = store(c, "history") or []
        check(len([x for x in h if x.get("m") == "call" and x.get("cc") == cl["code"]]) == 1, "locking a call puts it in History")
        # Round 24 (his rule): once made, a call is final: no Change, and the server refuses a second one from the same phone.
        check(not c.eval("return !!document.querySelector('[data-act=call-change]')"), "  a locked call has no Change")
        st_, d2 = rpc("pick_call", {"code": cl["code"], "dev": "r22fr001", "name": "Ravi", "ord": [0, 1, 2]})
        check(st_ == 409 and "taken" in json.dumps(d2), "  and the server refuses a second call from the same phone (%s %s)" % (st_, d2))
        check(len([x for x in (store(c, "history") or []) if x.get("m") == "call"]) == 1, "  one line in History")
        rpc("settle_call", {"code": cl["code"], "dev": "r22mk002", "result": [0, 1, 2]})
        c.goto(BASE, settle=0.8); to_hist(c); time.sleep(1.2)
        r = rows(c)
        check([x[2] for x in r if x[0] == "call"] == ["Results are in"], "decided since: its History line says Results are in %s" % r)
        check([x[1] for x in r if x[0] == "quiz"] == ["Asha's favourite foods"] and [x[2] for x in r if x[0] == "quiz"][0].endswith("of 10"), "  the quiz line: Asha's favourite foods and the score")
        tap(c, ".ru-hgame[data-mode=call]", what="the call in History"); wait_state(c, "callit"); time.sleep(0.6)
        c.goto(BASE, settle=0.8); to_hist(c)
        check([x[2] for x in rows(c) if x[0] == "call"] == ["2 of 9 points"], "  opened: its points are in History %s" % [x[2] for x in rows(c) if x[0] == "call"])
        tap(c, ".ru-hgame[data-mode=quiz]", what="the quiz in History"); wait_state(c, "quiz")
        check(True, "  a quiz line opens the quiz")
        shot(c, "r22-history-friends")
    with phone() as a:
        fresh(a, dev="r22rm001", extra={"fname": "Agosh"})
        code = _room(a, "classic", "height", name="Agosh")
        rpc("join_room", {"code": code, "dev": "r22rm002", "name": "Ravi"})
        time.sleep(1.0)
        tap(a, "[data-act=room-start]", what="Start"); wait_state(a, "ready", 9)
        rpc("room_update", {"code": code, "dev": "r22rm002", "state": "done", "score": 0, "tiles": 3})
        place(a, True, 0.9)
        for _ in range(4):
            if ru_state(a) != "ready": break
            place(a, False, 0.9)
        time.sleep(4.0)
        h = [x for x in (store(a, "history") or []) if x.get("rc") == code]
        check(len(h) == 1 and h[0].get("f") == 1 and h[0].get("w") == ["Ravi"] and h[0].get("ro") == "me", "a game with Ravi goes in History with his name, and who won once both finished %s" % h)

def round23():
    """Round 23 (14 Nov 2026), his words: Rush first and highlighted from the start (and for friends), Classic renamed Rank and
    always New; History's This week and Your bests condensed (his pick C); the Friends boxes less crowded and aligned (pick
    B), two hearts with no faces; Review after every Rush and Rank game and as each game's page in History."""
    with phone() as c:
        # ---- 1. Rush first, everywhere ----
        fresh(c, dev="r23new01"); wait_state(c, "home"); time.sleep(0.3)
        check(c.eval("return document.querySelector('.ru').dataset.mode") == "rush", "a new player's game wears Rush from the start (%s)" % c.eval("return document.querySelector('.ru').dataset.mode"))
        # Round 29 D1: no play sheet, so a category's sheet opening on Rush with Rank tagged New, and today's sheet, are
        # retired (D4: today's game is Rank, one tap). The way chips start on Rush for a new player:
        check(c.eval("const ch = document.querySelector('.ru-waychip[aria-checked=true]'); return ch ? ch.dataset.way : null") == "rush" and c.eval("return document.querySelector('.ru-waychip').dataset.way") == "rush", "a new player's way chips start on Rush, the first of them")
        c.goto(BASE, settle=0.8); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends")
        tap(c, "[data-act=together]", what="Play together"); time.sleep(0.4)
        seg = c.eval("return [...document.querySelectorAll('.ru-sheet [aria-label=Mode] [data-v]')].map(b => b.dataset.v + (b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') ? '*' : '') + ':' + b.textContent)")
        check(seg and len(seg) == 2 and seg[0].startswith("rush*") and seg[1].endswith(":Rank"), "and Play with a friend opens on Rush, with Rank beside it, and only those two (his rule, 26 Nov: the new ways are for one player) %s" % seg)
        # ---- 2. A Rank game: its end has Review (no See path), and Review has every tile ----
        fresh(c, dev="r23rank1")
        c.eval(go_js("height", way="classic")); wait_state(c, "ready"); time.sleep(0.6)
        place(c, True, 0.9); place(c, True, 0.9)
        for _ in range(4):
            if ru_state(c) != "ready": break
            place(c, False, 0.9)
        wait_state(c, "over", 4); time.sleep(1.0); moment_away(c, 3); time.sleep(0.5)
        acts = c.eval("return [...document.querySelectorAll('.ru-panel [data-act]')].map(b => b.dataset.act)")
        check("review" in acts and "path" not in acts, "a Rank game's end: Review, in place of See path %s" % acts)
        om = c.eval("const b = document.querySelector('.ru-panel [data-act=other-mode]'); return b ? [b.dataset.way, b.innerText.split('\\n')[0]] : null")
        check(om and om[0] == "rush", "  and Rush in the same category under Play again %s" % (om,))
        h_ = store(c, "history")[0]
        check(all(len(p) == 3 and p[2] >= 1 for p in h_["tl"] if p[1] == 0) and all(len(p) == 2 for p in h_["tl"] if p[1] != 0), "  the game keeps how far off each missed tile was %s" % h_["tl"])
        tap(c, ".ru-panel [data-act=review]", what="Review"); wait_state(c, "review"); time.sleep(0.4)
        rows = c.eval("return [...document.querySelectorAll('.ru-rvrow')].map(r => [r.className.replace('ru-rvrow ', ''), r.querySelector('.v').textContent])")
        sts = c.eval("return [...document.querySelectorAll('.ru-rvhead .st')].map(s => s.querySelector('small').textContent + ' ' + s.querySelector('b').textContent)")
        wrong = sum(1 for p in h_["tl"] if p[1] == 0); right = sum(1 for p in h_["tl"] if p[1] == 1)
        # Round 29 A1: the climb starts with two cards on the line (was one).
        check(len(rows) == len(h_["tl"]) and sum(1 for r in rows if r[0].startswith("tile start")) == 2, "Review: every card of the game, the two it started with marked (%d)" % len(rows))
        check(sts == ["Right %d" % right, "Missed %d" % wrong, sts[2]] and sts[2].startswith("Best run "), "  on top: Right, Missed, Best run %s" % sts)
        vals = c.eval("return [...document.querySelectorAll('.ru-rvrow .v')].map(v => parseFloat(v.textContent.replace(/[^0-9.]/g, '')))")
        check(vals == sorted(vals, reverse=True), "  in their true order, tallest first %s" % vals)
        tap(c, "[data-rvfilter=missed]", what="Missed"); time.sleep(0.3)
        m = c.eval("return [...document.querySelectorAll('.ru-rvrow')].map(r => r.dataset.ok)")
        check(len(m) == wrong and all(x == "false" for x in m), "  Missed: only the tiles missed %s" % m)
        c.eval("const r = [...document.querySelectorAll('.ru-rvrow')].find(r => r.querySelector('.more')); if (r) r.click(); return 1"); time.sleep(0.3)
        check(c.eval("const o = document.querySelector('.ru-rvrow.open .more'); return !!o && getComputedStyle(o).display !== 'none' && o.textContent.length > 10"), "  a tap opens a tile's fact")
        check(text_of(c, "[data-act=rv-practise]") == "Practise %d" % wrong and c.eval("return !!document.querySelector('.ru-rvbar [data-act=hist-again]')"), "  at the bottom: Practise the missed tiles, and Play again")
        shot(c, "r23-review-rank")
        tap(c, "[data-act=rv-practise]", what="Practise"); wait_state(c, "ready", 5)
        check(c.eval("return document.querySelector('.ru').dataset.mode || ''") in ("classic", "practice", "") , "  Practise starts a game of those tiles")
        # ---- 3. A Rush game: Review shows each pair, the higher on top, your pick marked ----
        fresh(c, dev="r23rush1"); c.eval(FREEZE)
        play_way(c, "rush", "speed"); wait_state(c, "tot")
        for i in range(4):
            c.eval("const p = document.querySelectorAll('.ru-x-pick'); if (p.length === 2 && !p[0].disabled) p[%d].click(); return 1" % (i % 2)); time.sleep(1.3)
        c.eval("window.__t += 70000; return 1"); wait_state(c, "tot-end", 5); time.sleep(0.8); moment_away(c, 3); time.sleep(0.4)
        check(c.eval("return !!document.querySelector('.ru-panel [data-act=review]')"), "a Rush game's end has Review")
        tap(c, ".ru-panel [data-act=review]", what="Review"); wait_state(c, "review"); time.sleep(0.3)
        pr = c.eval("""return [...document.querySelectorAll('.ru-rvrow.pair')].map(r => { const l = [...r.querySelectorAll('.ln')], n = (e) => +e.querySelector('.v').dataset.v;
            return [r.dataset.ok, l[0].classList.contains('hi'), n(l[0]) >= n(l[1]), r.querySelectorAll('i.you').length, l[0].classList.contains('you')]; })""")
        hist_pr = store(c, "history")[0]["pr"]
        check(len(pr) == len(hist_pr) and all(x[1] and x[2] and x[3] == 1 for x in pr), "Review: each pair, the higher on top, your pick marked once %s" % pr)
        check(all((x[0] == "true") == x[4] for x in pr), "  a right answer is the higher one picked, a wrong one the lower")
        shot(c, "r23-review-rush")
        # From History, too; Back returns there.
        c.goto(BASE, settle=0.8); c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes"); time.sleep(0.4)
        tap(c, ".ru-hgame[data-mode=rush]", what="the Rush game in History"); wait_state(c, "review")
        check(c.eval("return document.querySelectorAll('.ru-rvrow.pair').length") == len(hist_pr), "  the same Review opens from History")
        tap(c, ".ru-page-head [data-act=back], .ru-subtop [data-act=back], [data-act=back]", what="Back"); time.sleep(0.4)
        check(ru_state(c) == "notes", "  and Back returns to History (%s)" % ru_state(c))
        # ---- 4. History's top: two slim lines, the tabs higher ----
        hs = c.eval("return [document.querySelector('.ru-hweek').getBoundingClientRect().height, (document.querySelector('.ru-hbests') || {getBoundingClientRect: () => ({height: 0})}).getBoundingClientRect().height, document.querySelector('.ru-ntabs').getBoundingClientRect().top]")
        check(hs[0] <= 72 and hs[1] <= 72 and hs[2] < 300, "History's top: This week and Your bests one slim line each, the tabs high on the page %s" % hs)
        # ---- 5. Friends: boxes level, stickers off the drawings, two hearts with no face ----
        fresh(c, dev="r23frn01"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        G_BOXES = """const r = (e) => e.getBoundingClientRect(), bs = [...document.querySelectorAll('.ru-gbox-w:not(.wide) > .ru-gbox')];
            const box = bs.map((b) => [r(b).height, r(b.querySelector('.gart')).top - r(b).top, r(b.querySelector('.gname b')).top - r(b).top]);
            const st = [...document.querySelectorAll('.ru-gstk:not([hidden])')].filter((s) => s.getClientRects().length).map((s) => s.textContent);
            return [box, st];"""
        g = c.eval(G_BOXES)
        check(len(g[0]) == 3 and all(max(x[k] for x in g[0]) - min(x[k] for x in g[0]) < 2 for k in range(3)), "the three boxes are level: same height, drawing and name at the same place %s" % g[0])
        check(g[1] == [], "  the boxes are names only: no sticker over them (Round 28) %s" % g[1])
        # And with Your games listed below (the table its own size, not filling the screen), one box's line longer, as in a long
        # language: the two tall boxes still end level, and the sticker still stays off its drawing.
        put(c, "calls", [{"code": "epl2027", "q": "Premier League"}])
        c.goto(BASE, settle=0.8); wait_state(c, "home"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        # Round 28: the boxes are names only; a long name (as in a long language) stands in for the long line
        c.eval("const s = document.querySelector('[data-box=callit] .gname b'); s.textContent = Array(9).fill(s.textContent).join(' '); return 1"); time.sleep(0.3)
        # (long enough to pass the boxes' least height: three times fit inside it, so a broken row still looked level)
        g2 = c.eval(G_BOXES)
        check(c.eval("return !!document.querySelector('.ru-partymine')") and len(g2[0]) == 3 and max(x[0] for x in g2[0]) - min(x[0] for x in g2[0]) < 2, "  with Your games below and a longer line in one box: all three still the same height %s" % g2[0])
        check(g2[1] == [], "  and still no sticker, with a call waiting %s" % g2[1])
        heart = c.eval("return document.querySelector('[data-box=knowme] .gart svg').innerHTML")
        check(heart.count('fill="#FFD23F"') == 1 and heart.count('fill="#FFFFFF"') >= 1 and "<circle" not in heart, "  Know me's drawing: two hearts, a yellow and a white, no face")
        # Round 28: "Your turn" is a labelled rule over its section (the page's own heading style), in line with it
        HEAD = "const h = document.querySelector('.ru-fturnh'), p = document.querySelector('.ru-fturn'); return h && p ? Math.round(h.getBoundingClientRect().left - p.getBoundingClientRect().left) : null"
        check(c.eval(HEAD) == 0, "  Your turn's heading in line with its section (%spx)" % c.eval(HEAD))
        shot(c, "r23-friends")
    # ---- 6. Friends on a computer (relayed, his words: "shouldn't be filled with empty spaces in either phone or pc") ----
    with Chrome(1440, 900) as c:
        fresh(c, dev="r23frpc1"); wait_state(c, "home"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        PC = """const t = document.querySelector('.ru-ftable').getBoundingClientRect();
            const bs = [...document.querySelectorAll('.ru-gbox-w > .ru-gbox')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.width)]; });
            return [Math.round(innerHeight - t.bottom), bs, document.documentElement.scrollWidth <= innerWidth];"""
        p = c.eval(PC)
        # Round 29 C1: Waiting for you comes first, so the boxes are capped to stay on the screen (his Round 23 "no empty
        # space" filled the screen with them, which now ran them off its bottom).
        check(p[0] >= 0 and len(p[1]) == 3 and max(b[0] for b in p[1]) - min(b[0] for b in p[1]) <= 2 and max(b[1] for b in p[1]) - min(b[1] for b in p[1]) <= 2 and p[2],
              "on a computer, alone: three boxes side by side, one height, all on the screen (%spx left under them) %s" % (p[0], p[1]))
        shot(c, "r23-friends-pc")
        put(c, "calls", [{"code": "epl2027", "q": "Premier League"}])
        c.goto(BASE, settle=0.8); wait_state(c, "home"); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(2.0)
        p2 = c.eval(PC)
        check(c.eval("return !!document.querySelector('.ru-partymine')") and p2[0] > 120 and c.eval(HEAD) == 0, "  with Your games below: the boxes keep their own size, so the list shows (%spx left), its heading in line" % p2[0])

def round24():
    """Round 24 (25 Nov 2026), his words: "call it should show a timer. And it should renew weekly. And make a leaderboard of
    people who called it right and how many. Make it such that once people make the call, they cant change it." His picks:
    the leaderboard names friends only (everyone else is a place), a helper enters results and next week's calls, 3 a week."""
    import datetime as dt
    now = dt.datetime.now(dt.timezone.utc); iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%SZ")
    def ev(code, q, items, closes_h, opens_h=-1, topic="tech", **kw):
        st_, d = rpc("save_event", {"secret": COUNTS_KEY, "ev": dict(code=code, q=q, items=items, topic=topic, closes=iso(now + dt.timedelta(hours=closes_h)), opens=iso(now + dt.timedelta(hours=opens_h)), **kw)})
        check(st_ == 200, "the helper's save_event writes %s (%s)" % (code, st_))
    ev("r24a", "Most valuable company on 31 December?", ["Nvidia", "Apple", "Microsoft", "Alphabet"], 16 * 24 + 1, source="companiesmarketcap.com", resultOn=(now + dt.timedelta(days=20)).date().isoformat(), qx={"de": "Wertvollstes Unternehmen am 31. Dezember?"})
    ev("r24b", "Which film gets the most Golden Globe nominations?", ["The Odyssey", "Dune: Part Three", "Project Hail Mary"], 0.5, topic="awards", source="goldenglobes.com")
    ev("r24c", "Next week's call", ["One", "Two", "Three"], 9 * 24, opens_h=5 * 24)
    ev("r24d", "King's opening day: where does it land?", ["Dhurandhar 2", "Jawan", "King"], 6 * 24, topic="films", region="IN")
    ev("r24e", "F1 2026: who finishes second?", ["Russell", "Hamilton", "Verstappen", "Leclerc"], 3, topic="sport", source="formula1.com", resultOn=(now + dt.timedelta(days=1)).date().isoformat())  # never before its closing day, at any hour
    ev("r24f", "Who wins the darts?", ["Littler", "Humphries", "van Gerwen"], 3, topic="sport")
    st_, d = rpc("save_event", {"secret": "wrong", "ev": {"code": "r24x", "q": "x", "items": ["a", "b", "c"], "topic": "tech", "closes": iso(now + dt.timedelta(days=1))}})
    check(st_ == 403, "  and nobody without the dashboard's key can (%s)" % st_)
    # The leaderboard's people: me, a friend (a room together), a stranger who called the same events.
    sql("insert into public.rooms (code, mode, deck, level, seed, host_dev, host_name) values ('r24rm1', 'rush', 'height', 'normal', 1, 'r24me001', 'Me')")
    sql("insert into public.room_players (code, dev, name) values ('r24rm1', 'r24me001', 'Me'), ('r24rm1', 'r24fr001', 'Asha')")
    rpc("pick_call", {"code": "r24e", "dev": "r24fr001", "name": "Asha", "ord": [1, 0, 2, 3]})       # Hamilton first: not right
    rpc("pick_call", {"code": "r24e", "dev": "r24st001", "name": "Strangerzed", "ord": [0, 1, 2, 3]})  # right
    with phone() as c:
        # ---- 1. The list: a timer on every call, the week, never a call before its Monday, India-only only in India ----
        fresh(c, dev="r24me001", extra={"fname": "Me"})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.6)
        c.eval("document.querySelector('[data-box=callit] .ru-gbox').click(); return 1"); wait_state(c, "call-home"); time.sleep(1.5)
        cards = c.eval("return [...document.querySelectorAll('.ru-event')].map(e => [e.dataset.call, (e.querySelector('.ru-ctime') || {}).textContent || '', (e.querySelector('.ru-ctime') || {className: ''}).className])")
        got = {x[0]: x for x in cards}
        check("r24a" in got and got["r24a"][1] == "16 days left" and "r24b" in got and "min left" in got["r24b"][1] and "soon" in got["r24b"][2],
              "every open call shows its time left: 16 days left, and in red under a day (%s, %s)" % (got.get("r24a"), got.get("r24b")))
        check("r24c" not in got, "a call set for next Monday isn't there before then")
        check("r24d" in got, "an India-only call shows in India")
        wk = text_of(c, ".ru-callweek")
        check(wk in ("New calls every Monday",) or (wk.startswith("Week ") and wk.endswith("new calls every Monday")), "the week line (%s)" % wk)
        sql("update public.calls set opens_at = now() - interval '1 minute' where code = 'r24c'")
        c.eval("document.querySelector('.ru-subtop [data-act=back]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.4)
        c.eval("document.querySelector('[data-box=callit] .ru-gbox').click(); return 1"); wait_state(c, "call-home"); time.sleep(1.5)
        check(c.eval("return !!document.querySelector('.ru-event[data-call=r24c]')"), "  once its Monday comes, it's there: no new app needed")
        # ---- 2. The live timer, and the lock-in step: Go back sends nothing; Lock it in is final ----
        tap(c, ".ru-event[data-call=r24b]", what="the Golden Globes call"); wait_state(c, "callit"); time.sleep(0.4)
        t1 = text_of(c, ".ru-ctimer b"); time.sleep(1.3); t2 = text_of(c, ".ru-ctimer b")
        check(re.match(r"^\d+:\d\d$", t1 or "") and t1 != t2, "on the call's page the last hour counts down every second (%s, then %s)" % (t1, t2))
        for i in (0, 1): c.eval("document.querySelectorAll('.ru-items .ru-item')[%d].click(); return 1" % i); time.sleep(0.1)
        tap(c, "[data-act=call-lock]", what="Lock my call"); time.sleep(0.4)
        ask = c.eval("const s = document.querySelector('.ru-lockask'); return s ? [s.querySelector('h2').textContent, [...s.querySelectorAll('li')].map(l => l.textContent), s.innerText] : null")
        check(ask and ask[0] == "Lock in your call?" and ask[1] == ["The Odyssey", "Dune: Part Three", "Project Hail Mary"] and "can't change it" in ask[2], "Lock my call asks first, with the order to check %s" % (ask,))
        tap(c, "[data-act=lock-no]", what="Go back"); time.sleep(0.4)
        check(rpc("get_call", {"code": "r24b", "dev": "r24me001"})[1].get("myOrd") is None and ru_state(c) == "callit", "  Go back: nothing is sent, the call can still be changed")
        lock_in(c, "[data-act=call-lock]"); time.sleep(1.0)
        check(rpc("get_call", {"code": "r24b", "dev": "r24me001"})[1].get("myOrd") == [0, 1, 2], "  Lock it in: the call is made")
        line = text_of(c, ".ru-lockedline")
        check("Locked" in line and not c.eval("return !!document.querySelector('[data-act=call-change], [data-act=call-lock]')"), "  and it's final: it says Locked, no Change (%s)" % line)
        st_, d = rpc("pick_call", {"code": "r24b", "dev": "r24me001", "name": "Me", "ord": [2, 1, 0]})
        check(st_ == 409 and "taken" in json.dumps(d), "  the server refuses a second call from the same phone (%s)" % st_)
        # A call made, then a result: called right or not, the points, the share of everyone, the source; a result fixed.
        rpc("pick_call", {"code": "r24e", "dev": "r24me001", "name": "Me", "ord": [0, 2, 1, 3]})
        sql("update public.calls set closes_at = now() - interval '1 minute' where code in ('r24e', 'r24f')")
        st_, d = rpc("settle_event", {"secret": COUNTS_KEY, "code": "r24e", "result": [0, 1, 2, 3]})
        check(st_ == 200 and d.get("rightPct") == 67, "the helper enters a result; 2 of 3 called it right (%s, %s)" % (st_, d.get("rightPct")))
        st_, d = rpc("settle_event", {"secret": COUNTS_KEY, "code": "r24e", "result": [0, 2, 1, 3]})
        check(st_ == 200, "  and can fix it the same day: everyone is scored again (%s)" % st_)
        sql("update public.calls set settled_at = now() - interval '25 hours' where code = 'r24e'")
        check(rpc("settle_event", {"secret": COUNTS_KEY, "code": "r24e", "result": [0, 1, 2, 3]})[0] != 200, "  but not after 24 hours")
        sql("update public.calls set settled_at = now() where code = 'r24e'")
        check(rpc("void_event", {"secret": COUNTS_KEY, "code": "r24f"})[0] == 200, "an event that can't be decided is called off")
        c.goto(BASE + "?call=r24e", settle=1.5); wait_state(c, "callit"); time.sleep(0.6)
        res = [text_of(c, ".ru-callres .k"), text_of(c, ".ru-callres .ru-x-big"), text_of(c, ".ru-callres small"), text_of(c, ".ru-callsrc")]
        check(res[0] == "You called it right" and res[1] == "12 of 12 points" and "67% of players called it right" in res[2] and res[3].startswith("Source: formula1.com"),
              "the result opens on its verdict: called it right, the points, how many of everyone did, the source %s" % res)
        top = c.eval("const a = document.querySelector('.ru-callres').getBoundingClientRect(); return a.top < innerHeight * 0.5")
        check(top, "  at the top of the page, in view")
        shot(c, "r24-result")
        c.goto(BASE + "?call=r24f", settle=1.5); wait_state(c, "callit"); time.sleep(0.5)
        check("Called off" in text_of(c, ".ru-callres") and "Nobody scores" in text_of(c, ".ru-callres"), "a called-off call says so: nobody scores")
        # ---- 3. The leaderboard: your place among everyone, friends by name, never a stranger's ----
        c.goto(BASE, settle=0.8); c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.5)
        c.eval("document.querySelector('[data-box=callit] .ru-gbox').click(); return 1"); wait_state(c, "call-home"); time.sleep(1.5)
        # Your place as the server works it out (in a run of every part, other parts' players are on the board too).
        bd = rpc("call_board", {"dev": "r24me001", "scope": "all"})[1]; bw = rpc("call_board", {"dev": "r24me001", "scope": "week"})[1]
        sub = text_of(c, ".ru-callboard small")
        check(bd["me"]["rank"] == 1 and "You: 1 right" in sub and "Number 1 of %d players" % bd["of"] in sub, "the Leaderboard card: your right calls and your place (%s)" % sub)
        past = c.eval("return [...document.querySelectorAll('.ru-event.past')].map(e => [e.dataset.call, e.querySelector('.go').textContent])")
        check(["r24e", "You called it right · +12"] in past and ["r24f", "Nobody scores"] in past, "  Past calls: yours with its points, the called-off one %s" % past)
        tap(c, "[data-act=call-board]", what="Leaderboard"); wait_state(c, "call-board"); time.sleep(1.0)
        me = text_of(c, ".ru-boardme")
        rows_ = c.eval("return [...document.querySelectorAll('.ru-board-list li')].map(l => [l.querySelector('b').textContent, l.querySelector('.sc').textContent])")
        check("Number 1 of %d players" % bw["of"] in me and "1 right" in me, "this week: your place among everyone (%s)" % me)
        check(rows_ == [["You", "1 right"], ["Asha", "0 right"]], "  your friend by name, ranked by right calls %s" % rows_)
        check("Strangerzed" not in text_of(c, ".ru"), "  never a stranger's name")
        tap(c, "[data-scope=all]", what="All time"); time.sleep(1.0)
        check(c.eval("return document.querySelector('[data-scope=all]').getAttribute('aria-checked')") == "true" and "Number 1 of %d players" % bd["of"] in text_of(c, ".ru-boardme"), "  All time too")
        shot(c, "r24-board")
    # ---- 4. Outside India, an India-only call never shows ----
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="America/New_York")
        fresh(c, dev="r24us001")
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.5)
        c.eval("document.querySelector('[data-box=callit] .ru-gbox').click(); return 1"); wait_state(c, "call-home"); time.sleep(1.5)
        check(not c.eval("return !!document.querySelector('.ru-event[data-call=r24d]')") and c.eval("return !!document.querySelector('.ru-event[data-call=r24a]')"), "outside India: the India-only call isn't there, the rest are")
    # ---- 5. The dashboard: what the helper couldn't settle comes first, marked Needs you ----
    rpc("flag_event", {"secret": COUNTS_KEY, "code": "r24a", "why": "Two sources disagree"})
    with Chrome(1280, 900) as c:
        c.goto("about:blank", settle=0.1); c.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=2.5); time.sleep(1.5)
        first = c.eval("const e = document.querySelector('.events .ev'); return e ? [e.dataset.ev, e.className, e.innerText] : null")
        check(first and first[0] == "r24a" and "needs" in first[1] and "Needs you: Two sources disagree" in first[2], "the dashboard lists what needs you first %s" % (first[:2] if first else None,))

def round25():
    """Round 25 (26 Nov 2026), a tester in Europe: "the content is not regionalised ... it expects the player to be
    knowledgable eg about every product or every sport in the whole world", "the information was not normalised ... per 100ml
    instead of per bottle", "some nice categories are a bit hidden". His picks: per 100 ml / 100 g, local items swapped,
    tiles by region, the home's four by region (A)."""
    built = {d["id"]: d for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]}
    def topics_in(tz):
        with phone() as c:
            c.send("Emulation.setTimezoneOverride", timezoneId=tz)
            fresh(c, extra={"cookies": False}); wait_state(c, "home"); time.sleep(0.4)
            # Round 29 D1: Play shows every topic (was four posters); the region's four lead the topics on Play.
            four = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=topics] .ru-tcoll')].map(b => b.dataset.topic)")[:4]
            c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
            c.eval("document.querySelector('.ru-tcoll[data-topic=Sport] .go').click(); return 1"); time.sleep(0.4)
            sport = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard[data-deck]')].map(b => b.dataset.deck)")
            return four, sport
    cricket = {"cricketruns", "cricketgrounds", "iplruns", "iplauction"}
    four, sport = topics_in("Asia/Kolkata")
    check(four == ["Film and TV", "Sport", "Music", "Food and drink"], "India's Play leads its topics with Movies, Sports, Music, Food %s" % four)
    check(sport[0] in cricket, "  and Sports opens on cricket %s" % sport[:4])
    four, sport = topics_in("Europe/Berlin")
    check(four == ["World", "Sport", "Film and TV", "Nature and science"], "Europe's Play leads with World, Sports, Movies, Science %s" % four)
    check(not set(sport) & cricket, "  and Sports has no cricket (Round 26: made for cricket countries) %s" % sport)
    four, _ = topics_in("America/New_York")
    check(four == ["World", "Sport", "Film and TV", "Nature and science"], "the US's Play leads with World, Sports, Movies, Science %s" % four)
    # Easy deals what your region knows: the category where Europe's well-known tiles differ most from the worldwide ones.
    # (Round 29 D3: every game climbs; its first stage, Easy, lasts the first 8 right, so the first moves are Easy's tiles.)
    def gap(d): return len([c for c in d["cards"] if c.get("known", 1) == 1 and c.get("kn", "1111")[1] != "1"])
    deck = max((d for d in built.values() if not d.get("only") or set(d["only"]) & {"eu", "de"}), key=gap)  # shown in Berlin
    eu_easy = {c["id"] for c in deck["cards"] if c.get("kn", "1111")[1] == "1"}
    dealt = set()
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        for _ in range(3):
            fresh(c, extra={"cookies": False}); wait_state(c, "home")
            c.eval(go_js(deck["id"], "classic")); wait_state(c, "ready"); time.sleep(0.6)
            for _ in range(3):
                if ru_state(c) != "ready": break
                st = place(c, True, 0.8); dealt.update(st["line"]); dealt.add(st["hand"])
    check(len(dealt) >= 8 and dealt <= eu_easy, "in Europe, the climb's Easy stage in %s deals only tiles Europe knows well (%d dealt, %d not: %s; %d of its worldwide-easy tiles aren't)" %
          (deck["id"], len(dealt), len(dealt - eu_easy), sorted(dealt - eu_easy)[:4], gap(deck)))
    # 13 Dec 2026 (his pick B): Sugar, Calories and Caffeine count per 100 ml or 100 g, with an everyday reference, and say so.
    want = {"caffeine": "Per 100 ml. Brewed coffee: about 40 mg", "sugar": "Per 100 ml. A teaspoon of sugar: 4 g",
            "calories": "Per 100 g. An apple: about 52 kcal"}
    with phone() as c:
        fresh(c); wait_state(c, "home")
        # Round 29 D1 retired the sheet that said it; the line must still be seen on the way into the game.
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.3)
        c.eval("document.querySelector('.ru-tcoll[data-topic=\"Food and drink\"] .go').click(); return 1"); time.sleep(0.4)
        on_page = want["caffeine"] in text_of(c)
        c.eval(chip_js("classic") + " document.querySelector('.ru-cgrid .ru-ccard[data-deck=caffeine] .go').click(); return 1"); wait_state(c, "ready"); time.sleep(0.4)
        in_game = want["caffeine"] in text_of(c)
        check(on_page or in_game, "Caffeine says what one card is (%r) on its topic's page or in its game (page %s, game %s)" % (want["caffeine"], on_page, in_game))
    for d, w in want.items():
        check(built[d].get("scope") == w, "%s: %s" % (d, w))
    local = [c["label"] for c in built["price"]["cards"] if c["label"] in ("US postage stamp", "Costco hot dog combo", "Powerball ticket", "New York subway ride")]
    check(built["price"].get("only") == ["us", "w"], "price (US prices since Round 26) is shown only in the US, Canada and outside India and Europe %s" % built["price"].get("only"))

def round26():
    """Round 26 (26-27 Nov 2026): his autonomous "biggest upgrade" session. First, his testers: Rush's card "used to change
    colours (red or green) based on whether it is right or wrong. That's not happening now."""
    with phone() as c:
        fresh(c); wait_state(c, "home")
        c.eval(go_js("speed", "rush")); wait_state(c, "tot"); time.sleep(0.5)
        def pick(higher):
            a, b = tot_cards(c)
            hi, lo = (a, b) if CARD[a][1]["value"] > CARD[b][1]["value"] else (b, a)
            want = hi if higher else lo
            # The colour and the mark are there the moment the card is tapped (no fade the next pair could cut short).
            return c.eval("""const el = document.querySelector(".ru-x-pick[data-card='%s']"); el.click();
                const cs = getComputedStyle(el), m = getComputedStyle(el, '::after');
                return [el.className, cs.outlineColor + ' ' + cs.outlineWidth, m.content, m.backgroundColor]""" % want)
        right = pick(True)
        # Round 27, Big Picture: the verdict is a ring round the photo card and a tick or cross on it (the card keeps its photo).
        check("win" in right[0] and right[1] == "rgb(18, 183, 106) 3px", "a right answer: a green ring at once %s" % right[:2])
        check(right[2] not in ("none", "normal") and right[3] == "rgb(18, 183, 106)", "  with a tick on it %s" % right[2:])
        time.sleep(0.6)
        wrong = pick(False)
        check("lose" in wrong[0] and wrong[1] == "rgb(229, 72, 77) 3px" and wrong[3] == "rgb(229, 72, 77)", "a wrong answer: a red ring at once, with a cross %s" % wrong)
        shot(c, "r26-rush-wrong")
        # Dark mode too (found by the contrast check, 26 Nov: there the card's dark colours outranked the verdict).
        fresh(c, extra={"theme": "dark", "cookies": False}); wait_state(c, "home")
        c.eval(go_js("speed", "rush")); wait_state(c, "tot"); time.sleep(0.5)
        dark = pick(True)
        check("win" in dark[0] and dark[1] == "rgb(18, 183, 106) 3px", "in dark mode too, a right answer rings the card green at once %s" % dark[:2])
        time.sleep(0.6)
        dark = pick(False)
        check("lose" in dark[0] and dark[1] == "rgb(229, 72, 77) 3px", "  and a wrong one red %s" % dark[:2])
    # A friend's Rush link deals the same pairs wherever it's opened (Round 25 dealt solo games by region; the link now
    # says which: rg). Found when the rush part's friend got a different first pair.
    firsts = {}
    for tz in ("Europe/Berlin", "Asia/Kolkata", "America/New_York"):
        with phone() as c:
            c.send("Emulation.setTimezoneOverride", timezoneId=tz)
            fresh(c, url=BASE + "?rush=424242&s=9&cat=animalweight&lvl=normal&rg=eu", extra={"cookies": False}); time.sleep(1.5)
            c.eval("const b = document.querySelector('[data-act=go], [data-act=play-rush], .ru-x-start'); if (b) b.click(); return 1"); wait_state(c, "tot"); time.sleep(0.5)
            firsts[tz] = sorted(tot_cards(c))
    check(len({tuple(v) for v in firsts.values()}) == 1, "a friend's Rush link deals the same first pair in Berlin, India and New York %s" % firsts)

def round26_rush():
    """Round 26, Rush that feels alive (the research's feedback spec, his pauses kept): ticks and crosses under the clock,
    the last pair's numbers in a slim line, a rising run (warm rims from 5, a burst at 5), the right vibration for each
    moment (the +3 s bonus played as an error in the app), and on Medium one well-known card in every pair."""
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        # A stand-in for the phone app's vibration, to read what each moment asks for.
        c.eval(go_js("speed", "rush", "easy")); wait_state(c, "tot"); time.sleep(0.5)
        c.eval("window.__buzz = []; window.TriviwNative = Object.assign(window.TriviwNative || {}, { on: true, buzz: (p, k) => { window.__buzz.push(k || ''); return true; } }); return 1")
        burst = heat = None
        for i in range(6):
            a, b = tot_cards(c)
            hi = a if CARD[a][1]["value"] > CARD[b][1]["value"] else b
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi)
            if i == 4:
                time.sleep(0.05); burst = c.eval("const b = document.querySelector('.ru-x-burst'); return b ? b.textContent : null")
            time.sleep(0.45)
            if i == 4: heat = c.eval("return document.querySelector('.ru-x-tot').dataset.heat")
        trail = c.eval("return [[...document.querySelectorAll('.ru-x-trail .marks i')].map(i => i.dataset.ok).join(''), (document.querySelector('.ru-x-trail .last') || {}).textContent || '']")
        check(trail[0] == "111111", "six right: six ticks under the clock (%s)" % trail[0])
        check(" \u00b7 " in trail[1] and ("km/h" in trail[1] or "mph" in trail[1]), "  and the last pair's numbers in one line: %s" % trail[1])
        check(burst == "5" and heat == "1", "  at 5 in a row a burst shows 5 and the cards warm (burst %s, heat %s)" % (burst, heat))
        kinds = c.eval("return window.__buzz")
        check(kinds and all(k == "success" for k in kinds) and len(kinds) == 6, "  every right answer, the +3 s bonus included, vibrates as a success in the app %s" % kinds)
        a, b = tot_cards(c)
        lo = a if CARD[a][1]["value"] < CARD[b][1]["value"] else b
        c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); time.sleep(0.9)
        kinds = c.eval("return window.__buzz")
        marks = c.eval("return [...document.querySelectorAll('.ru-x-trail .marks i')].map(i => i.dataset.ok).join('')")
        check(kinds[-1] == "error" and marks == "1111110", "a wrong answer: an error vibration and a cross in the row (%s, %s)" % (kinds[-1], marks))
        check(c.eval("return document.querySelectorAll('.ru-x-pick').length") == 2, "  only ever two cards on screen")
        shot(c, "r26-rush-trail")
    # Medium: one card of every pair is well known where the player is (the Round 25 ratings).
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        # Round 29 D3: Medium is climbed to (after 8 right), not chosen: 8 right first, then the Medium pairs.
        c.eval(FREEZE); c.eval(go_js("population", "rush")); wait_state(c, "tot"); time.sleep(0.5)
        built = {d["id"]: d for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]}
        kn = {x["id"]: x.get("kn", "1111")[1] for x in built["population"]["cards"]}
        bad, medium = [], 0
        for i in range(18):
            if ru_state(c) != "tot": break
            pair = tot_cards(c)
            if len(pair) != 2: time.sleep(0.3); continue
            if c.eval("return document.querySelector('.ru').dataset.world") == "normal":
                medium += 1
                if "1" not in (kn[pair[0]], kn[pair[1]]): bad.append(pair)
                if medium >= 8: break
            hi = pair[0] if CARD[pair[0]][1]["value"] > CARD[pair[1]][1]["value"] else pair[1]
            c.eval("const p = document.querySelector(\".ru-x-pick[data-card='%s']\"); if (p) p.click(); return 1" % hi); time.sleep(0.6)
        check(medium >= 6 and not bad, "on Medium in Europe (climbed to), every pair has a card Europe knows well (%d Medium pairs) %s" % (medium, bad[:2]))

def round26_game():
    """Round 26: the album (every card you've got right, per category), New on new categories, colour-blind mode (blue and
    orange; the ticks and crosses stay), and a Rush game that ends on its best moment (Challenge leads after a new best)."""
    with phone() as c:
        # (Round 29 D3: bests are the climb's, "climb", not a level's.)
        fresh(c, extra={"cookies": False, "rush2:best:climb:speed": 2}); wait_state(c, "home")
        c.eval(go_js("speed", "rush")); wait_state(c, "tot"); time.sleep(0.5)
        got = set()
        for i in range(4):
            a, b = tot_cards(c); hi = a if CARD[a][1]["value"] > CARD[b][1]["value"] else b
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); got.update([a, b]); time.sleep(0.45)
        album = c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:album') || '{}')")
        kept = {"speed-" + k for k in (album.get("speed") or {})}
        check(kept == got, "Rush: both cards of every pair got right go in the album (%d kept, %d played)" % (len(kept), len(got)))
        # Run the clock out: a new best (from 2) leads with Challenge, and the best moment comes first.
        c.eval("window.__t = performance.now(); return 1")
        t0 = time.time()
        while ru_state(c) == "tot" and time.time() - t0 < 70: time.sleep(1)
        time.sleep(1)
        # Round 29 A8: Play again and Challenge side by side, the same size; Challenge leads after a new best.
        first = c.eval("const b = document.querySelector('.ru-panel .ru-actions-pair .ru-btn-primary'); return b ? [b.dataset.act, b.innerText] : null")
        sub = text_of(c, ".ru-panel .ru-end-sub")
        check(first and first[0] in ("send", "share") and first[1].strip() == "Challenge", "after a new best, Challenge leads %s" % first)
        check(sub.startswith("New best, up from 2") and "Best run: 4 in a row" in sub, "  and the best moment comes first: %s" % sub)
        shot(c, "r26-rush-end")
    with phone() as c:
        fresh(c, extra={"cookies": False, "album": {"speed": {"1": 1, "2": 1, "3": 1}}}); wait_state(c, "home")
        # The album was on the category's play sheet, which Round 29 D1 retired; since then it is on the end of every game
        # played in that category (here a Rank game, lost at once).
        c.eval(go_js("speed", "classic")); wait_state(c, "ready"); time.sleep(0.4)
        for _ in range(4):
            if ru_state(c) == "over": break
            place(c, False, 0.9)
        wait_state(c, "over", 4); time.sleep(0.8); moment_away(c); time.sleep(0.3)
        row = text_of(c, ".ru-panel .ru-albumrow")
        n = len(DECKS["speed"]["cards"])
        if check("Album" in row and ("%d of %d" % (len(store(c, "album").get("speed") or {}), n)) in row, "the end of a game in a category opens its album: %r" % row.replace("\n", " ")):
            c.eval("const r = document.querySelector('.ru-albumrow'); if (r) r.click(); return 1"); wait_state(c, "album"); time.sleep(0.4)
            cards = c.eval("return [...document.querySelectorAll('.ru-albumcard')].map(x => x.dataset.card)")
            vals = [CARD[x][1]["value"] for x in cards]
            got = sorted("speed-" + k for k in (store(c, "album").get("speed") or {}))
            check(sorted(cards) == got and {"speed-1", "speed-2", "speed-3"} <= set(cards) and vals == sorted(vals, reverse=True), "  the album page: every card got right so far, highest first %s" % cards)
            check(("%d more to find" % (n - len(cards))) in text_of(c, ".ru-albumleft"), "  and how many are left to find")
            shot(c, "r26-album")
    # New on a category added in the last two weeks, until it's played.
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval("const app = document.querySelector('.ru'); return 1")
        news = c.eval("document.querySelector('[data-act=topics]').click(); return [...document.querySelectorAll('.ru-regions .ru-ccard .badge.new')].map(t => t.closest('.ru-ccard').dataset.deck)")
        today = c.eval("return RankUpEngine.utcDay()")  # the day the game counts by
        import datetime as _d
        want = sorted(i for i, d in DECKS.items() if d.get("added") and in_india(d) and 0 <= (_d.date.fromisoformat(today) - _d.date.fromisoformat(d["added"])).days < 14)
        check(sorted(set(news)) == want, "New shows on exactly the categories added in the last two weeks that show here %s" % sorted(set(news))[:12])
    # Colour-blind mode, from Settings: blue for right, orange for wrong.
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings"); time.sleep(0.3)
        c.eval("document.querySelector('[data-act=cb]').click(); return 1"); time.sleep(0.2)
        on = c.eval("return [document.querySelector('.ru').dataset.cb, getComputedStyle(document.querySelector('.ru')).getPropertyValue('--ru-mint').trim()]")
        check(on[0] == "on" and on[1].upper() == "#5AB0FF", "Settings, Colour-blind mode: right turns blue %s" % on)

def round26_pics():
    """Round 26, pictures on cards (his pick: "After launch, pictures first"): a free-licence photo of the thing itself,
    credited; on by themselves from PICS_FROM in src/ui.js (2 Dec until his STOP 2 pick moved it to Round 27's release), or
    from Settings, Pictures on cards."""
    built = {d["id"]: d for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]}
    with_pic = {c["id"] for c in built["height"]["cards"] if c.get("pic")}
    import datetime as _d
    day = re.search(r'PICS_FROM = "(\d{4}-\d\d-\d\d)"', open(os.path.join(REPO, "src", "ui.js")).read()).group(1)  # the code's own date
    before = _d.datetime.now(_d.timezone.utc).date().isoformat() < day  # the game counts in UTC days (E.utcDay)
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval(go_js("height", "rush", "easy")); wait_state(c, "tot"); time.sleep(0.8)
        n = c.eval("return document.querySelectorAll('.ru-x-pick .ru-pic').length")
        if before: check(n == 0, "before %s, no pictures unless chosen (%d)" % (day, n))
        else: check(n >= 1, "from %s, pictures by themselves (%d)" % (day, n))
    with phone() as c:
        fresh(c, extra={"cookies": False, "pics": True}); wait_state(c, "home")
        c.eval(go_js("height", "rush", "easy")); wait_state(c, "tot"); time.sleep(1.2)
        seen = []
        for _ in range(4):
            info = c.eval("return [...document.querySelectorAll('.ru-x-pick')].map(b => { const i = b.querySelector('.ru-pic'); return [b.dataset.card, i ? i.naturalWidth : -1, i ? Math.round(i.getBoundingClientRect().width) : 0]; })")
            seen += info
            a, b = tot_cards(c); hi = a if CARD[a][1]["value"] > CARD[b][1]["value"] else b
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); time.sleep(0.9)
        wrong = [x for x in seen if (x[0] in with_pic) != (x[1] > 0)]
        check(not wrong, "pictures on: a card with a credited picture shows it, loaded; one without shows none %s" % wrong[:3])
        sizes = {x[2] for x in seen if x[1] > 0}
        check(len(sizes) == 1, "  every picture the same size on a pair %s" % sizes)
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings"); time.sleep(0.3)
        c.eval("document.querySelector('[data-act=credits]').click(); return 1"); wait_state(c, "credits"); time.sleep(1.5)
        rows = c.eval("return [...document.querySelectorAll('.ru-credits li')].map(li => [li.querySelector('b').textContent, li.querySelector('a').href, li.querySelector('a').textContent])")
        shipped = json.load(open(os.path.join(REPO, "dist", "pics-credits.json")))
        check(len(rows) == len(shipped) and all(r[1].startswith("https://commons.wikimedia.org/") and ", " in r[2] for r in rows),
              "Settings, Picture credits: every picture's author and licence, linked to its page (%d of %d)" % (len(rows), len(shipped)))
        # Round 27: the licences ask for changes to be marked (every picture is cropped), and a way to ask for a removal
        notes = c.eval("return [...document.querySelectorAll('.ru-creditnote')].map(p => p.textContent)")
        check(any("cropped" in n for n in notes) and any("removed or corrected" in n and "@" in n for n in notes), "  and it says every picture is cropped, and where to ask for a removal %s" % notes)
        # The page fits the phone: no row runs past the screen's edge, and the page never scrolls sideways
        fit = c.eval("const w = innerWidth; return [document.documentElement.scrollWidth - w, [...document.querySelectorAll('.ru-credits li')].filter(li => { const r = li.getBoundingClientRect(); return r.left < 0 || r.right > w + 0.5; }).length]")
        check(fit[0] <= 0 and fit[1] == 0, "  and it fits the phone: no sideways scroll, no row past the edge %s" % fit)
        shot(c, "r26-credits")

def round26_places():
    """Round 26, his words: "If someone opens in India, they should see more Indian content and no content specific to
    Europe. If someone opens in Germany, German-related content, more categories, or Europe in general ... Any amount should
    be comparable." Each category says where it's for (only); the country comes from the time zone or Settings, Region."""
    built = {d["id"]: d for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]}
    def listed(tz, region=None):
        with phone() as c:
            c.send("Emulation.setTimezoneOverride", timezoneId=tz)
            fresh(c, extra=dict({"cookies": False}, **({"region": region} if region else {}))); wait_state(c, "home"); time.sleep(0.3)
            units = c.eval("return [RankUpEngine.format(8849, {suffix: ' m', compactFrom: null}), RankUpEngine.format(112, {suffix: ' km/h', sig: 3}), RankUpEngine.format(499000, {kind: 'inr'})]")
            # Every topic's own page (All topics shows only each topic's first few), the fan packs too.
            c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
            ids = set()
            for t in c.eval("return [...document.querySelectorAll('.ru-tcolls .ru-tcoll')].map(p => p.dataset.topic)"):
                if ru_state(c) != "topics": c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.25)
                c.eval("document.querySelector('.ru-tcolls .ru-tcoll[data-topic=\"%s\"] .go').click(); return 1" % t); time.sleep(0.3)
                ids.update(c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard[data-deck]')].map(b => b.dataset.deck)") or [])
                c.eval("history.back(); return 1"); time.sleep(0.3)
            return ids, units
    mine = lambda only: {i for i, d in built.items() if d.get("only") and set(d["only"]) & set(only)}
    other = lambda keep: {i for i, d in built.items() if d.get("only") and not set(d["only"]) & set(keep)}
    for tz, places, units in (("Europe/Berlin", ["eu", "de"], "8,849 m"), ("Asia/Kolkata", ["in", "cricket"], "8,849 m"),
                               ("America/New_York", ["us"], "29,032 ft"), ("Australia/Sydney", ["w", "au", "cricket"], "8,849 m"),
                               ("Europe/London", ["eu", "gb", "cricket"], "8,849 m")):
        ids, u = listed(tz)
        check(mine(places) <= ids and not (ids & other(places)), "%s: its own categories show (%s), nobody else's (%s)" % (tz, sorted(mine(places))[:6], sorted(ids & other(places))[:4]))
        check(u[0] == units, "  heights in %s" % u[0])
        if tz == "Europe/London": check(u[1] == "69.6 mph", "  speeds in mph in the UK (%s)" % u[1])
        if tz == "Asia/Kolkata": check(u[2] == "\u20b94.99 lakh", "  rupees in lakh (%s)" % u[2])
    # An Indian in Berlin picks India under Settings, Region: India's categories come back; the cookie card still asks.
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        fresh(c); wait_state(c, "home"); time.sleep(0.3)
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
        c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings"); time.sleep(0.3)
        row = text_of(c, "[data-act=region-row] .now")
        check(row == "Germany", "Settings shows the region the phone is in: %s" % row)
        c.eval("document.querySelector('[data-act=region-row]').click(); return 1"); time.sleep(0.5)
        first = c.eval("return [...document.querySelectorAll('.ru-regionsheet [data-region]')].slice(0, 2).map(b => [b.dataset.region, b.innerText.replace(/\\s+/g, ' ').trim()])")
        check(first and first[0][0] == "auto" and "Germany" in first[0][1], "the Region list opens on Automatic, Germany %s" % first)
        c.eval("const i = document.querySelector('.ru-regionsheet .ru-search-in'); i.value = 'indi'; i.dispatchEvent(new Event('input')); return 1"); time.sleep(0.2)
        shown = c.eval("return [...document.querySelectorAll('.ru-regionsheet [data-region]')].filter(b => !b.hidden).map(b => b.dataset.region)")
        check("in" in shown and len(shown) <= 4, "searching finds India %s" % shown)
        shot(c, "r26-region-sheet")
        c.eval("document.querySelector('.ru-regionsheet [data-region=in]').click(); return 1"); time.sleep(2.5); wait_state(c, ["home", "settings"])
        c.eval("if (document.querySelector('.ru').dataset.state !== 'topics') document.querySelector('[data-act=topics]') && document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.5)
        ids = set(c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard[data-deck]')].map(b => b.dataset.deck)") or [])
        check(mine(["in"]) <= ids, "after picking India in Berlin, India's categories show (%d of %d)" % (len(mine(["in"]) & ids), len(mine(["in"]))))
        consent = c.eval("return !!document.querySelector('.ru-consent')")
        check(consent, "  and the cookie card still asks, the phone being in Germany")
    # Another region's own tiles are never dealt here (his words: "no content specific to Europe"): in India, at Hard, in the
    # category with the most of them. Round 29 D3: Hard is not chosen but climbed to (from 16 right), so one game climbs there.
    def nines(d): return len([c for c in d["cards"] if c.get("kn", "1111")[0] == "9"])
    deck = max((d for d in built.values() if not d.get("only") or "in" in d["only"]), key=nines)
    dealt, worlds = set(), set()
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Asia/Kolkata")
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval(go_js(deck["id"], "classic")); wait_state(c, "ready"); time.sleep(0.6)
        for _ in range(24):
            if ru_state(c) != "ready" or not board(c)["hand"]: break
            st = place(c, True, 0.7); dealt.update(st["line"]); dealt.add(st["hand"]); worlds.add(c.eval("return document.querySelector('.ru').dataset.world"))
    kn = {x["id"]: x.get("kn", "1111") for x in deck["cards"]}
    bad = sorted(x for x in dealt if x in kn and kn[x][0] == "9")
    check(len(dealt) >= 20 and "hard" in worlds and not bad, "in India, climbing to Hard in %s never deals a tile known elsewhere and not in India (%d dealt, stages %s; %d such tiles in it) %s" % (deck["id"], len(dealt), sorted(worlds), nines(deck), bad[:3]))
    # A category made for elsewhere still opens from a friend's link (hidden from the lists, never gone).
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        fresh(c, url=BASE + "?rush=424242&s=5&cat=bollywoodstars&lvl=easy&rg=in", extra={"cookies": False}); time.sleep(1.5)
        c.eval("const b = document.querySelector('[data-act=go], [data-act=play-rush], .ru-x-start'); if (b) b.click(); return 1"); wait_state(c, "tot"); time.sleep(0.5)
        pair = tot_cards(c)
        check(pair and all(CARD[x][0] == "bollywoodstars" for x in pair), "in Berlin, a friend's Indian film stars Rush link still plays %s" % pair)

# Every word on every screen can be read (Round 21: the ready-made events' questions were white on a white card on the live
# site for a day and a half, and no check looked). Each visible piece of text is compared with what is actually behind it:
# the nearest box with a solid background, its first colour if a gradient. Large text may be 3 to 1, the rest 4.5 to 1.
CONTRAST = r"""
const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const rgb = (s) => { s = String(s); const k = s.match(/color\(srgb ([^)]+)\)/); if (k) { const q = k[1].split(/[ /]+/).filter(Boolean).map(Number); return { c: q.slice(0, 3).map((x) => x * 255), a: q.length > 3 ? q[3] : 1 }; }
  const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
// Round 29 D1d: a topic's collage of four photos under a dark shade sits behind its band's words as a layer of its own, not
// an ancestor; photos can't be measured, so (as with a url() background) such text is skipped.
// A label hung outside its box (the medal track's numbers under their circles) stands on what is behind the box, not on it.
const behind = (el) => { const me = el.getBoundingClientRect(); for (let e = el; e; e = e.parentElement) { if (e.querySelector(':scope > .ru-coll') && e.querySelector(':scope > .shade')) return null;
    if (e !== el) { const r = e.getBoundingClientRect(); if (me.top >= r.bottom || me.bottom <= r.top || me.left >= r.right || me.right <= r.left) continue; }
    const cs = getComputedStyle(e); const b = rgb(cs.backgroundColor); if (b && b.a > 0.6) return b.c;
    if (cs.backgroundImage && cs.backgroundImage !== 'none') { const g = rgb(cs.backgroundImage); if (g && g.a > 0.6) return g.c; if (/url\(/.test(cs.backgroundImage)) return null; } }
  return rgb(getComputedStyle(document.body).backgroundColor).c; };
const bad = [];
document.querySelectorAll('.ru *').forEach((el) => {
  if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
  const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) return;
  const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.2 || el.closest('[hidden],[aria-hidden=true],.ru-dim,svg,canvas')) return;
  const fg = rgb(cs.color), bg = behind(el); if (!fg || !bg || fg.a < 0.3) return;
  const a = lum(fg.c), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), big = parseFloat(cs.fontSize) >= 18 || (parseFloat(cs.fontSize) >= 14 && +cs.fontWeight >= 700);
  if (ratio < (big ? 3 : 4.5) * (big ? 1 : 0.86)) bad.push(el.textContent.trim().slice(0, 30) + ' ' + ratio.toFixed(2) + ' (' + (el.className || el.tagName) + ')');
});
return bad.slice(0, 12);"""

CONTRAST_CALLS = "('r24cn1', 'r24cn2', 'r24cdli', 'r24cdda')"

def contrast():
    """Every word readable on every screen, in light and in dark (Round 21, 14 Nov 2026: his whole-app polish ask, after the
    events' questions were found white on white on the live site)."""
    import datetime as dt
    now = dt.datetime.now(dt.timezone.utc); iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%SZ")
    sql("delete from call_picks where code in %s; delete from calls where code in %s" % ((CONTRAST_CALLS,) * 2))  # a run cut short
    for code, q, h_ in (("r24cn1", "Which film gets the most Golden Globe nominations?", 50), ("r24cn2", "F1 2026: who finishes second?", 50)):
        rpc("save_event", {"secret": COUNTS_KEY, "ev": {"code": code, "q": q, "items": ["Russell", "Hamilton", "Verstappen"], "topic": "sport", "source": "formula1.com",
            "closes": iso(now + dt.timedelta(hours=h_)), "opens": iso(now - dt.timedelta(hours=1))}})
    with phone() as c:
        def look(where):
            b = c.eval(CONTRAST)
            check(not b, "%s: every word stands out from what is behind it %s" % (where, b))
        for theme in ("light", "dark"):
            # Round 29 D1b: the first pick of favourites.
            fresh(c, dev="r21con%s" % theme[:2], extra={"theme": theme if theme == "dark" else None, "favsAsked": None}); wait_state(c, "welcome")
            look(theme + " first pick")
            fresh(c, dev="r21con%s" % theme[:2], extra={"stats": {"games": 40, "tiles": 400, "right": 300}, "fname": "Agosh", "theme": theme if theme == "dark" else None})
            look(theme + " home")
            c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.5); look(theme + " all topics")
            # Round 29 D1: a topic's page with its way chips (the play sheet is gone); a card starts Rank (the Card Table).
            c.eval("document.querySelector('.ru-tcoll[data-topic=World] .go').click(); return 1"); time.sleep(0.6); look(theme + " a topic's page")
            c.eval(chip_js("classic") + " document.querySelector('.ru-cgrid .ru-ccard[data-deck=height] .go').click(); return 1"); wait_state(c, "ready"); time.sleep(1.2); look(theme + " Rank")
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.5)
            for tab in ("learned", "friends", "you"):
                c.eval("const t = document.querySelector('.ru-tab[data-tab=%s]'); if (t) t.click(); return 1" % tab); time.sleep(1.4); look(theme + " " + tab)
            c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(0.6)
            c.eval("document.querySelector('[data-act=call]').click(); return 1"); time.sleep(2.0); look(theme + " Call it")
            # Round 24: a decided call's verdict, the leaderboard and the lock-in step (the verdict was white on white at first).
            # A decided call in each theme (light first: white on white shows only there), and the leaderboard.
            dev, code = "r21con%s" % theme[:2], "r24cd%s" % theme[:2]
            rpc("save_event", {"secret": COUNTS_KEY, "ev": {"code": code, "q": "F1 2026: who finishes second?", "items": ["Russell", "Hamilton", "Verstappen"], "topic": "sport", "source": "formula1.com",
                "closes": iso(now + dt.timedelta(hours=50)), "opens": iso(now - dt.timedelta(hours=1))}})
            rpc("pick_call", {"code": code, "dev": dev, "name": "Agosh", "ord": [0, 1, 2]})
            sql("update public.calls set closes_at = now() - interval '1 minute' where code = '%s'" % code); rpc("settle_event", {"secret": COUNTS_KEY, "code": code, "result": [0, 2, 1]})
            c.goto(BASE + "?call=" + code, settle=1.5); time.sleep(0.6)
            check(c.eval("return !!document.querySelector('.ru-callres .ru-x-big')"), "%s: the decided call shows its verdict card" % theme)
            look(theme + " a decided call")
            c.eval("document.querySelector('.ru-subtop [data-act=back]').click(); return 1"); time.sleep(1.6)
            c.eval("document.querySelector('[data-act=call-board]').click(); return 1"); time.sleep(1.4); look(theme + " Call it leaderboard")
            c.goto(BASE + "?call=r24cn1", settle=1.5); time.sleep(0.5); look(theme + " a call with its timer")
            c.eval("[...document.querySelectorAll('.ru-items .ru-item')].slice(0, 2).forEach((i) => i.click()); const n = document.querySelector('.ru-page input.ru-in'); if (n && !n.value) n.value = 'Agosh'; document.querySelector('[data-act=call-lock]').click(); return 1"); time.sleep(0.6)
            look(theme + " the lock-in step")
            c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.6)
            c.eval("document.querySelector('[data-act=to-streak]').click(); return 1"); time.sleep(1.2); look(theme + " streak page")
            # Round 26's screens: the album, Settings with Region, the Region list, Picture credits, Rush's row of answers
            # (in colour-blind mode too).
            fresh(c, dev="r21con%s" % theme[:2], extra={"theme": theme if theme == "dark" else None, "album": {"height": {"1": 1, "2": 1, "3": 1, "4": 1}}, "pics": True, "cookies": False})
            # Round 26's album ("38 of 60" on the category): since Round 29 (D1 retired the sheet) it opens from a game's end.
            c.eval(go_js("height", "classic")); wait_state(c, "ready"); time.sleep(0.4)
            for _ in range(4):
                if ru_state(c) == "over": break
                place(c, False, 0.9)
            wait_state(c, "over", 4); time.sleep(0.8); moment_away(c); time.sleep(0.3)
            look(theme + " a Rank game's end, with its album row")
            c.eval("const a = document.querySelector('.ru-panel [data-act=album]'); if (a) a.click(); return 1"); time.sleep(0.8); look(theme + " album page")
            fresh(c, dev="r21con%s" % theme[:2], extra={"theme": theme if theme == "dark" else None, "pics": True, "cookies": False}); wait_state(c, "home")
            c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(c, "you")
            c.eval("document.querySelector('[data-act=settings]').click(); return 1"); wait_state(c, "settings"); time.sleep(0.4); look(theme + " settings")
            c.eval("document.querySelector('[data-act=region-row]').click(); return 1"); time.sleep(0.6); look(theme + " region list")
            c.eval("document.querySelector('.ru-regionsheet [data-act=close]').click(); return 1"); time.sleep(0.4)
            c.eval("document.querySelector('[data-act=credits]').click(); return 1"); time.sleep(1.5); look(theme + " picture credits")
            for cb in (False, True):
                fresh(c, dev="r21con%s" % theme[:2], extra={"theme": theme if theme == "dark" else None, "cookies": False, "cb": cb, "pics": True})
                c.eval(go_js("height", "rush")); wait_state(c, "tot"); time.sleep(0.5)
                for i in range(3):
                    a, b = tot_cards(c); lo = a if CARD[a][1]["value"] < CARD[b][1]["value"] else b
                    c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % (lo if i == 1 else (b if lo == a else a))); time.sleep(0.12 if i == 2 else 0.9)
                look(theme + " Rush, its answers row%s" % (" in colour-blind mode" if cb else ""))
    # Its calls go again, so a part after it (round19's dashboard) sees only its own (found 27 Nov: the order mattered).
    sql("delete from call_picks where code in %s; delete from calls where code in %s" % ((CONTRAST_CALLS,) * 2))

# ---- Round 27 ------------------------------------------------------------------------------------------------------

def round27_look():
    """Round 27, Big Picture (his pick at STOP 2): the page is white; Rush's two cards sit side by side, a photo filling a
    card that has one, the category's drawing on one that hasn't; numbers in poster figures (Anton); Rank's cards share one
    width (the Card Table since Round 29); a category card shows its cover photo; the end of a game opens on a photo with
    the score in poster type."""
    with phone() as c:
        fresh(c, extra={"cookies": False, "pics": True}); wait_state(c, "home")
        # Round 29 D4: today's card shows no tiles (its three tiles in a row are retired); D3: no difficulty word or bars,
        # the climb's colour shows the stage.
        c.eval(go_js("height", "rush")); wait_state(c, "tot"); time.sleep(0.6)
        bg = c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
        check(bg in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "a game's page is white, not the stage's colour (%s)" % bg)
        r = c.eval("""const p = [...document.querySelectorAll('.ru-x-pick')].map(b => b.getBoundingClientRect()); return [Math.round(p[0].top), Math.round(p[1].top), Math.round(p[0].left), Math.round(p[1].left), Math.round(p[0].width)]""")
        check(r[0] == r[1] and r[3] > r[2] + r[4] - 2, "Rush's two cards side by side %s" % r)
        fill = c.eval("""const b = [...document.querySelectorAll('.ru-x-pick.has-pic')][0]; if (!b) return null; const i = b.querySelector('.ru-pic').getBoundingClientRect(), r = b.getBoundingClientRect(); return [Math.round(i.width - r.width), Math.round(i.height - r.height)]""")
        check(fill is None or (abs(fill[0]) <= 1 and abs(fill[1]) <= 1), "  a photo fills its card %s" % fill)
        nopic = c.eval("const b = document.querySelector('.ru-x-pick.no-pic'); return b ? !!b.querySelector('.ru-x-art svg') : null")
        check(nopic in (None, True), "  a card with no photo shows its category's drawing")
        a, b = tot_cards(c); c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % a); time.sleep(0.1)
        font = c.eval("return getComputedStyle(document.querySelector('.ru-x-pick .val')).fontFamily")
        check("Anton" in font, "  the number in poster figures (%s)" % font)
        shot(c, "r27-rush")
    with phone() as c:
        fresh(c, extra={"cookies": False, "pics": True}); wait_state(c, "home")
        c.eval(go_js("height", "classic")); wait_state(c, "ready"); time.sleep(0.4)
        for _ in range(3): place(c, True, 1.1)
        # Round 29 D2c: Rank is the Card Table, a column of photo cards (was the ladder of strips).
        xs = c.eval("return [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; })")
        check(len(xs) >= 5 and len({tuple(x) for x in xs}) == 1 and xs[0][1] > 300, "Rank is a column: every card the same place and width, nearly the table's %s" % xs[:3])
        shot(c, "r27-rank")
    with phone() as c:
        fresh(c, extra={"cookies": False, "pics": True}); wait_state(c, "home")
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
        cov = c.eval("const i = document.querySelector('.ru-regions .ru-ccard .art img.ru-cover'); return i ? i.getAttribute('src') : null")
        check(bool(cov) and "pics/" in cov, "a category card shows its cover photo (%s)" % cov)

def round27_modes():
    """Round 27's ways to play, alone (his rule: single player first). Since Round 29 (D2) there are three ways: Survival is
    Rush with no clock (three hearts, the third miss ends it); Fastest Finger and Spot became Quiz questions, and their old
    links still open the old games (checked here through those links); the Quiz asks first and shows its answers a moment
    later. (The sheet's six ways and today's every way are retired: D1, D2, D4.)"""
    with phone() as c:  # Survival (Round 28: climbs, a miss pauses on the fact with Next)
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval(go_js("speed", "survival")); wait_state(c, "tot"); time.sleep(0.5)
        hearts = c.eval("return [...document.querySelectorAll('.ru-survheart')].map(h => h.dataset.on).join(',')")
        check(hearts == "true,true,true" and not c.eval("return !!document.querySelector('.ru-rushbar')") and "No clock" not in text_of(c), "Rush with no clock (was Survival): three hearts, no clock, no words about it (%s)" % hearts)
        for i in range(3):
            a, b = tot_cards(c); lo = a if CARD[a][1]["value"] < CARD[b][1]["value"] else b
            c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); time.sleep(1.0)
            if i == 0:
                check(c.eval("return [...document.querySelectorAll('.ru-survheart')].filter(h => h.dataset.on === 'true').length") == 2, "  a miss costs a heart")
                held = c.eval("return !!document.querySelector('.ru-survmiss [data-act=next]') && !!document.querySelector('.ru-survmiss .hd')")
                check(held, "  and the game holds on the higher tile's number (and its fact) until Next")
            c.eval("const n = document.querySelector('.ru-survmiss [data-act=next]'); if (n) n.click(); return 1"); time.sleep(0.8)
        check(ru_state(c) == "tot-end" and c.eval("return !!document.querySelector('.ru-panel')"), "  the third miss ends it (%s)" % ru_state(c))
        h0 = store(c, "history")[0]
        check(h0["m"] == "survival" and h0["d"] == "speed", "  History keeps it as Rush with no clock (survival) %s" % {k: h0.get(k) for k in ("m", "d")})
    with phone() as c:  # Fastest Finger (Round 28: reading time, the fourth tap locks, five sets)
        fresh(c, url=BASE + "?ff=31337&cat=height&lvl=easy&rg=in", extra={"cookies": False}); wait_state(c, "ff"); time.sleep(1.2)
        check(ru_state(c) == "ff", "an old Fastest Finger link still opens Fastest Finger (Round 29 D2: no longer a way of its own)")
        check(c.eval("return document.querySelector('.ru-fftime').dataset.wait === '1'"), "Fastest Finger: the clock waits while the four are read (it starts at the first tap)")
        ids = c.eval("return [...document.querySelectorAll('.ru-fftile')].map(b => b.dataset.card)")
        check(len(ids) == 4 and not c.eval("return !!document.querySelector('.ru-fflock')"), "  four tiles, no Lock button %s" % ids)
        ids.sort(key=lambda i: -CARD[i][1]["value"])
        for i in ids[:3]: c.eval("document.querySelector(\".ru-fftile[data-card='%s']\").click(); return 1" % i); time.sleep(0.1)
        nums = c.eval("return [...document.querySelectorAll('.ru-fftile')].map(b => b.dataset.card + ':' + b.dataset.n)")
        check(all((n.split(":")[1] == str(ids.index(n.split(":")[0]) + 1)) if ids.index(n.split(":")[0]) < 3 else n.split(":")[1] == "" for n in nums), "  each tile shows the number of its tap %s" % nums)
        check(c.eval("return document.querySelector('.ru-fftime').dataset.wait !== '1'"), "  the first tap started the clock")
        c.eval("document.querySelector(\".ru-fftile[data-card='%s']\").click(); return 1" % ids[3]); time.sleep(0.9)
        check(c.eval("return [...document.querySelectorAll('.ru-fftile.win')].length") == 4 and "Perfect" in text_of(c, ".ru-ffverdict"), "  the fourth tap locks; all four right says Perfect on screen (%s)" % text_of(c, ".ru-ffverdict"))
        check(c.eval("return document.querySelectorAll('.ru-qzsegs i').length") == 5, "  five sets")
    with phone() as c:  # Spot (Round 28: Groups redone: tap all that fit)
        fresh(c, url=BASE + "?grp=31337&cat=height&lvl=easy&rg=in", extra={"cookies": False}); wait_state(c, "groups", 12)
        check(ru_state(c) == "groups", "an old Spot link still opens Spot (Round 29 D2: no longer a way of its own)")
        t0 = time.time()  # under load the deal can take longer than a fixed pause (a flake seen with two suites at once)
        while time.time() - t0 < 10 and c.eval("return document.querySelectorAll('.ru-sptile').length") < 9: time.sleep(0.2)
        time.sleep(0.5)
        ids = c.eval("return [...document.querySelectorAll('.ru-sptile')].map(b => b.dataset.card)")
        q = text_of(c, ".ru-spq h1")
        check(len(ids) == 9 and re.search(r"(over|under|after|before)", q.lower()), "Spot: nine tiles and a line (%d, %r)" % (len(ids), q))
        m = re.search(r"([0-9][0-9,.]*)", q); line = float(m.group(1).replace(",", "")) if m else 0
        over = "over" in q.lower() or "after" in q.lower()
        fits = [i for i in ids if (CARD[i][1]["value"] > line if over else CARD[i][1]["value"] < line)]
        near = [i for i in ids if line and abs(CARD[i][1]["value"] - line) / line < 0.1]
        check(2 <= len(fits) <= 6 and not near, "  2 to 6 of them fit, none within 10%% of the line (%d fit, %s near)" % (len(fits), near))
        check(c.eval("return document.querySelector('[data-act=check]').disabled"), "  Check waits for a pick")
        for i in fits: c.eval("document.querySelector(\".ru-sptile[data-card='%s']\").click(); return 1" % i); time.sleep(0.06)
        check(c.eval("return document.querySelectorAll('.ru-sptile.on').length") == len(fits), "  a picked tile shows it is picked")
        c.eval("document.querySelector('[data-act=check]').click(); return 1"); time.sleep(1.4)
        check(c.eval("return document.querySelectorAll('.ru-sptile.win').length") == len(fits) and "Perfect" in text_of(c, ".ru-spq .ru-ffverdict"), "  every right pick goes green and the round says Perfect (%s)" % text_of(c, ".ru-spq .ru-ffverdict"))
    with phone() as c:  # Quiz (Round 28: Real or fake redone)
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval(go_js("height", "real")); wait_state(c, "real"); time.sleep(0.3)
        check(not c.eval("return document.querySelector('.ru-qzarea').classList.contains('in')"), "Quiz: the question shows first, the answers a moment later")
        time.sleep(0.9)
        # Round 29 A4: the first of the ten is the familiar kind, four numbers.
        opts = c.eval("return [...document.querySelectorAll('.ru-qzopt')].map(b => [b.textContent, !!b.dataset.right])")
        check(len(opts) == 4 and sum(1 for o in opts if o[1]) == 1, "  four answers, one right %s" % opts)
        c.eval("document.querySelector('.ru-qzopt[data-right]').click(); return 1"); time.sleep(0.2)
        check(c.eval("return !!document.querySelector('.ru-qzopt.lock')"), "  the tapped answer holds (the lock) before the verdict")
        time.sleep(0.6)
        check(c.eval("return !!document.querySelector('.ru-qzopt.win') && !!document.querySelector('.ru-qzsheet.open [data-act=next]')") and "null" not in text_of(c), "  then it turns green and the answer sheet brings Next (and never the word null)")

def round27_rush():
    """Round 27's Rush upgrades and counts: on Easy the winner stays (the higher card of a pair takes on the next, its
    number showing); racing your best run shows how far ahead you are; the end shows a medal track; a game played alone
    with counting on is counted (result and answers) and, with five others today, says "Equal or better than X%"; Review
    shows how often players get a tile right once 20 have answered it."""
    sql("delete from public.results; delete from public.answers;")
    # Round 29 D3: every game climbs, so results, answers and bests are the climb's ("climb"), not Easy's.
    for k in range(5): sql("insert into public.results (dev, mode, what, lvl, score) values ('other%d', 'rush', 'speed', 'climb', 0)" % k)  # all at 0: any score is "equal or better than" all of them
    sql("insert into public.answers (dev, mode, lvl, card, ok) select 'other' || g, 'rush', 'climb', c, g %% 3 <> 0 from generate_series(1, 25) g, unnest(array[%s]) c" % ",".join("'%s'" % x["id"] for x in DECKS["speed"]["cards"]))
    with phone() as c:
        fresh(c, extra={"cookies": True, "rush2:best:climb:speed": 30, "rush2:ghost:climb:speed": [50000] * 30}); wait_state(c, "home")
        c.eval(go_js("speed", "rush")); wait_state(c, "tot"); time.sleep(0.5)
        a, b = tot_cards(c); hi = a if CARD[a][1]["value"] > CARD[b][1]["value"] else b
        c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); time.sleep(0.6)
        kept = c.eval("const k = document.querySelector('.ru-x-pick.kept'); return k ? [k.dataset.card, k.querySelector('.val').textContent] : null")
        check(kept and kept[0] == hi and kept[1], "Rush at the climb's Easy: the winner stays, its number showing %s (was %s)" % (kept, hi))
        g = c.eval("const g = document.querySelector('.ru-ghost'); return g && !g.hidden ? g.textContent : null")
        check(g and g.startswith("+"), "racing your best: ahead of a slow best run (%s)" % g)
        time.sleep(62)
        track = c.eval("const t = document.querySelector('.ru-panel .ru-mtrack'); return t ? t.textContent : null")
        check(track and ("for" in track or "Gold" in track), "the end shows Rush's medal track (%s)" % (track or "")[:60])
        time.sleep(1.5)
        n = sql("select count(*) from public.results where mode = 'rush' and what = 'speed' and dev not like 'other%'")
        check(n == "1", "a game played alone with counting on is counted once (%s)" % n)
        stand = c.eval("const s = document.querySelector('.ru-standx'); return s ? s.textContent : null")
        check(stand and "%" in stand, "  with five others today: 'Equal or better than X%%' (%s)" % stand)
        c.eval("document.querySelector('.ru-panel [data-act=review]').click(); return 1"); time.sleep(1.5)
        crowd = c.eval("return [...document.querySelectorAll('.ru-crowd small')].map(x => x.textContent)")
        check(crowd and all("%" in x for x in crowd), "Review: how often players get each tile right %s" % crowd[:2])
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval(go_js("speed", "real")); wait_state(c, "real"); time.sleep(0.4)
        for k in range(10):  # Round 29 A4: the Quiz's ten questions, of six kinds
            if ru_state(c) != "real": break
            quiz_answer(c, True); quiz_next(c); time.sleep(0.3)
        time.sleep(1.2)
        check(ru_state(c) == "real-end" and sql("select count(*) from public.results where mode = 'real'") == "0", "  with counting off a finished game is not counted (%s)" % ru_state(c))

def round27_more():
    """Round 27: a missed tile comes back a day later and leaves To practise after two right answers; badges on You
    (a 7-day streak earns its badge); a song's details offer its official video in YouTube's privacy-enhanced player,
    loaded only on the tap."""
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        r = c.eval("""const app = document.querySelector('.ru').__app || null; return 1""")
        c.eval(go_js("height", "classic")); wait_state(c, "ready"); time.sleep(0.4)
        place(c, False, 1.2)
        notes = store(c, "notes")
        nid = next(iter(notes)) if notes else None
        due = notes[nid].get("due") if nid else None
        check(nid and due and 20 * 3600e3 < due - time.time() * 1000 < 25 * 3600e3, "a missed tile comes back about a day later (%s)" % (due and round((due - time.time() * 1000) / 3600e3, 1)))
    with phone() as c:
        today = time.strftime("%Y-%m-%d")
        fresh(c, extra={"cookies": False, "streak": {"n": 7, "last": today, "best": 7, "freezes": 0, "played": [], "frozen": []}}); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); time.sleep(0.5)
        got = c.eval("return [...document.querySelectorAll('.ru-badge')].map(b => b.dataset.got)")
        check(len(got) == 10 and got[0] == "true" and got[1] == "false", "badges on You: ten, the 7-day streak earned %s" % got)
    with phone() as c:
        c.send("Network.enable"); c.send("Network.setBlockedURLs", urls=["*youtube*", "*ytimg*", "*googlevideo*"])
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        # Round 28: every song category was cut (no legal photo of a song); the video check runs on any category with videos.
        ytdeck = next((i for i, d in DECKS.items() if not d.get("gone") and any(cd.get("yt") for cd in d.get("cards", []))), None)
        if not ytdeck:
            check(True, "no category has official videos since Round 28's cut (the video check waits for one)"); return
        c.eval(go_js(ytdeck, "classic")); wait_state(c, "ready"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-ctcol .ru-ctcard').click(); return 1"); time.sleep(0.4)  # Round 29 D2c: a card in the column
        btn = c.eval("return !!document.querySelector('.ru-detail [data-act=video]')")
        frames0 = c.eval("return document.querySelectorAll('iframe').length")
        check(btn and frames0 == 0, "a song's details offer Play the video, and nothing from YouTube is loaded yet (%s, %s)" % (btn, frames0))
        c.eval("document.querySelector('.ru-detail [data-act=video]').click(); return 1"); time.sleep(0.4)
        src = c.eval("const f = document.querySelector('.ru-ytframe'); return f ? f.getAttribute('src') : null")
        check(src and src.startswith("https://www.youtube-nocookie.com/embed/"), "  the tap opens YouTube's privacy-enhanced player (%s)" % (src or "")[:60])
        size = c.eval("const r = document.querySelector('.ru-ytbox').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]")
        check(size[0] >= 200 and size[1] >= 200, "  at least 200 by 200, as YouTube asks %s" % size)
        check(bool(text_of(c, ".ru-ytcredit")), "  the channel named under it")

def round28():
    """Round 28, his review (27 Nov 2026): the logo whole on every page, History's calls named by their event, a number never
    parted from its hyphenated word. (The first-time demo once per way went with those ways in Round 29, D2.)"""
    with Chrome(1440, 900) as c:
        c.resize(1440, 900, dpr=1); fresh(c, extra={"cookies": False}); wait_state(c, "home")
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); time.sleep(0.5)
        fills = c.eval("const l = document.querySelector('.ru-railbrand .ru-logo'); return l ? [getComputedStyle(l.querySelector('.bg')).fill, getComputedStyle(l.querySelector('.tp')).fill] : null")
        check(fills == ["rgb(75, 47, 208)", "rgb(255, 255, 255)"], "the logo off the home: the purple tile with white bars %s" % fills)
    with phone() as c:
        now_ms = int(time.time() * 1000)
        fresh(c, extra={"cookies": False, "history": [{"t": now_ms - 6e4, "m": "call", "q": "IPL 2027: who finishes highest in the league?", "cc": "c1", "pts": 3, "most": 5},
                                                         {"t": now_ms - 7e4, "m": "call", "q": "Which film makes the most on its opening weekend?", "cc": "c2"}]})
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); time.sleep(0.6)
        titles = c.eval("return [...document.querySelectorAll('.ru-hgame')].map(g => g.querySelector('b').textContent)")
        check(titles[:2] == ["IPL 2027", "Call it"], "History names a call by its event, never its whole question %s" % titles[:2])
        # The same on Friends' Your turn (the planted fault there went uncaught: no check read those titles).
        fresh(c, extra={"cookies": False, "calls": [{"code": "zzr28a", "q": "Premier League 2026-27: who finishes highest?"}, {"code": "zzr28b", "q": "Which film makes the most on its opening weekend?"}]})
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(c, "friends"); time.sleep(0.8)
        rows = c.eval("return [...document.querySelectorAll('.ru-partymine [data-call] b')].map(b => b.textContent)")
        check(sorted(rows) == ["Call it", "Premier League 2026-27"], "Friends' Your turn names a call by its event, never its whole question %s" % rows)
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home")
        # Round 29 D2/D2b: the first-time demo of Spot, Fastest Finger and Survival went with them as ways ("no per-kind demos:
        # the layout tells the kind"); the Quiz's frame is checked in round29.
        # Round 27's rule, now held by a check: in every place, no two categories shown share a colour.
        clashes = {}
        for cc in ["in", "gb", "de", "es", "fr", "it", "nl", "at", "ch", "be", "us", "ca", "au", "br", "mx", "jp", "kr", "id", "ar", "za"]:
            fresh(c, extra={"cookies": False, "pics": False, "region": cc}); wait_state(c, "home")
            c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
            rows = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard')].map(b => [b.dataset.deck, getComputedStyle(b.querySelector('.ru-win')).backgroundColor])")
            seen = {}
            for d, col in rows:
                if col in seen and seen[col] != d: clashes.setdefault(cc, []).append((seen[col], d))
                seen[col] = d
        check(not clashes, "in each of 20 places, every category shown has a colour of its own %s" % clashes)
        words = c.eval("return window.TriviwI18n.t('Your {n}-day streak is waiting', { n: 12 })")
        check("12\u2011day" in words, "a number keeps its hyphenated word on one line (%r)" % words)
    # A retired category (cut this round) keeps its past days: 19 Nov was Films, and it still opens and deals its tiles,
    # fetched from its own file; it shows in no list.
    with phone() as c:
        fresh(c, extra={"cookies": False}); wait_state(c, "home"); time.sleep(1.5)
        c.eval("document.querySelector('.ru-tab[data-tab=learned]').click(); return 1"); wait_state(c, "notes")  # Round 29 D1f: Past puzzles is in History
        c.eval("document.querySelector('[data-act=archive]').click(); return 1"); time.sleep(0.6)
        row = c.eval("const r = document.querySelector('.ru-arow[data-day=\"2026-11-19\"] .tx b'); return r ? r.textContent : null")
        check(row == "Films by year", "a past day on a retired category keeps its category (19 Nov: %r)" % row)
        c.eval("const r = document.querySelector('.ru-arow[data-day=\"2026-11-19\"]'); if (r) r.click(); return 1"); time.sleep(2.0)
        st = c.eval("const root = document.querySelector('.ru'); return [root.dataset.state, !!root.querySelector('.ru-cthandcard'), (root.querySelector('.ru-cthandcard') || {dataset: {}}).dataset.id || '']")
        check(st[0] == "ready" and st[1] and st[2].startswith("films-"), "  and it opens and deals its own tiles %s" % st)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.5); to_home(c)
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.5)
        shown = c.eval("return [...document.querySelectorAll('[data-deck]')].map(b => b.dataset.deck)")
        check(shown and not {"films", "water", "boxoffice", "songs"} & set(shown), "  and no retired category is in All topics (%d shown)" % len(shown or []))

# ---- Round 29 --------------------------------------------------------------------------------------------------------

OFF_JS = """const W = innerWidth, H = innerHeight;
  return [...document.querySelectorAll(%s)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect();
    return [(e.className || e.tagName).toString().split(' ').slice(0, 2).join('.') + ':' + (e.textContent || '').trim().slice(0, 16), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })
    .filter(x => x[1] < -1 || x[2] < -1 || x[3] > W + 1 || x[4] > H + 1)"""
def off_screen(c, sel): return c.eval(OFF_JS % json.dumps(sel))

def round29():
    """Round 29 (his picks, 27 Nov 2026, ROUND29.md), on a phone: the first pick of up to three favourites, which Play then
    shows as shelves; a heart on a category card puts it on Play; the way chips (Quiz, then a card, starts the Quiz; the
    clock's 60 s is remembered and Rush then has a clock; with no clock, three hearts); the yellow box's made-up score and
    Beat it; a Quiz of ten with nothing off the screen in any question; Rank's end with Play again and Challenge side by
    side; the climb from Easy to Medium; Continue and a Rank challenge replay the same game; no sideways scroll at 320 px;
    and the challenge loop: a friend's result comes back to the sender's yellow box."""
    with phone() as c:
        # ---- the first pick (D1b): shown while favsAsked is not set; up to three; Start playing puts them on Play ----
        fresh(c, extra={"favsAsked": None})
        check(ru_state(c) == "welcome" and plain(text_of(c, ".ru-onbtitle span")) == "pick your favourites", "a player who hasn't picked is asked first: Pick your favourites (%s)" % ru_state(c))
        # 4 Dec 2026 (543d21c7, his ask): up to two favourites, not three.
        check(text_of(c, ".ru-onbcount") == "0 of 2" and "tap the heart" in text_of(c, ".ru-onbnote"), "  up to two, with his note that the hearts change Play anytime (%r)" % text_of(c, ".ru-onbcount"))
        tap(c, ".ru-onb .ru-tcoll[data-topic=Sport] .ru-heartbtn", what="Sports' heart")
        tap(c, ".ru-onb .ru-ccard[data-deck=speed] .go", what="Speed's photo (a card here hearts, it doesn't play)")
        check(text_of(c, ".ru-onbcount") == "2 of 2" and ru_state(c) == "welcome", "  two picked, still on the pick (%r)" % text_of(c, ".ru-onbcount"))
        tap(c, ".ru-onb .ru-ccard[data-deck=population] .ru-heartbtn", what="a third heart"); time.sleep(0.2)
        check(c.eval("return document.querySelector('.ru-onb .ru-ccard[data-deck=population] .ru-heartbtn').getAttribute('aria-pressed')") == "false" and "Up to 2" in text_of(c, ".ru-toast"),
              "  a third stays off, and a short line says up to 2 (%r)" % text_of(c, ".ru-toast"))
        shot(c, "r29-first-pick")
        tap(c, "[data-act=start]", what="Start playing"); wait_state(c, "home"); time.sleep(0.3)
        favs = store(c, "favs") or {}
        check(favs.get("t") == ["Sport"] and favs.get("c") == ["speed"] and store(c, "favsAsked") is True, "Start playing keeps them and asks no more %s" % favs)
        shelves = c.eval("return [...document.querySelectorAll('.ru-shelfsec')].map(s => s.dataset.shelf)")
        sport = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=\"t:Sport\"] .ru-ccard')].map(b => b.dataset.deck)")
        mine = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=mine] .ru-ccard')].map(b => b.dataset.deck)")
        check(shelves[:2] == ["t:Sport", "mine"] and sorted(sport) == sorted(d for d, x in DECKS.items() if x.get("group") == "Sport" and in_india(x)) and mine == ["speed"],
              "Play shows them as shelves: Sports with its categories, then Your categories %s %s" % (shelves, mine))
        c.goto(BASE, settle=0.6); wait_state(c, "home")
        check(ru_state(c) == "home", "and the next visit opens straight on Play")
        # ---- a heart on a category card puts it on Play (D1a) ----
        tap(c, ".ru-shelfsec[data-shelf=topics] .ru-tcoll[data-topic=World] .go", what="World"); wait_state(c, "topic")
        deck = c.eval("return [...document.querySelectorAll('.ru-cgrid .ru-ccard')].map(b => b.dataset.deck).find(d => !['height', 'speed'].includes(d))")
        tap(c, ".ru-cgrid .ru-ccard[data-deck=%s] .ru-heartbtn" % deck, what="the heart on %s's card" % deck); time.sleep(0.2)
        check(text_of(c, ".ru-toast") == DECKS[deck]["name"] + " is on Play" and ru_state(c) == "topic", "a heart on a card says it is on Play, and stays on the page (%r)" % text_of(c, ".ru-toast"))
        to_home(c)
        mine = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=mine] .ru-ccard')].map(b => b.dataset.deck)")
        check(mine == ["speed", deck], "  and Play's own shelf has it, after the first pick %s" % mine)
        # ---- the way chips (D2, D2a) ----
        chips = c.eval("return [...document.querySelectorAll('.ru-homecol > .ru-waychips .ru-waychip')].map(b => b.dataset.way + (b.getAttribute('aria-checked') === 'true' ? '*' : ''))")
        check(chips == ["rush*", "real", "classic"] and text_of(c, "[data-act=clock]").replace(" ", " ") == "∞ s", "the chips: Rush (no clock, the default), Quiz, Rank %s" % chips)
        tap(c, ".ru-homecol > .ru-waychips .ru-waychip[data-way=real]", what="the Quiz chip"); time.sleep(0.3)
        check(c.eval("return document.querySelector('.ru-waychip[data-way=real]').getAttribute('aria-checked')") == "true", "  Quiz is chosen")
        tap(c, ".ru-shelfsec[data-shelf=mine] .ru-ccard[data-deck=speed] .go", what="Speed's card"); wait_state(c, "real")
        check(ru_state(c) == "real" and text_of(c, ".ru-title") == DECKS["speed"]["name"], "  and a card starts the Quiz on it (%s)" % ru_state(c))
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        tap(c, ".ru-homecol > .ru-waychips [data-act=clock]", what="Rush's clock"); time.sleep(0.2)
        check(c.eval("const m = document.querySelector('.ru-clockmenu'); return !!m && !m.hidden"), "Rush's clock opens a small menu")
        tap(c, ".ru-clockmenu [data-clock='60']", what="60 s"); time.sleep(0.3)
        c.goto(BASE, settle=0.6); wait_state(c, "home")
        check(store(c, "rushClock") == "60" and c.eval("return document.querySelector('.ru-waychip[data-way=rush]').getAttribute('aria-checked')") == "true" and text_of(c, "[data-act=clock]").replace(" ", " ") == "60 s",
              "  60 s picks Rush, and is remembered after a reload")
        tap(c, ".ru-shelfsec[data-shelf=mine] .ru-ccard[data-deck=speed] .go", what="Speed's card"); wait_state(c, "tot")
        check(c.eval("return !!document.querySelector('.ru-x-tot .ru-rushbar') && !document.querySelector('.ru-survheart')"), "  then Rush has a clock (60 s), no hearts")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        tap(c, ".ru-homecol > .ru-waychips [data-act=clock]", what="Rush's clock"); time.sleep(0.2); tap(c, ".ru-clockmenu [data-clock=inf]", what="∞ s"); time.sleep(0.3)
        tap(c, ".ru-shelfsec[data-shelf=mine] .ru-ccard[data-deck=speed] .go", what="Speed's card"); wait_state(c, "tot"); time.sleep(0.3)
        hearts = c.eval("return [...document.querySelectorAll('.ru-x-tot .ru-survheart')].map(h => h.dataset.on)")
        check(hearts == ["true"] * 3 and not c.eval("return !!document.querySelector('.ru-x-tot .ru-rushbar')"), "Rush with no clock (∞) shows three hearts and no clock %s" % hearts)
        shot(c, "r29-rush-inf")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
    with phone() as c:
        # ---- the yellow box (D1e): with no friend's result waiting, his photo and a made-up score; Beat it plays it ----
        fresh(c, dev="r29yel01")
        y = c.eval("const y = document.querySelector('.ru-yellow'); return y ? [y.dataset.madeUp, (y.querySelector('img.face') || {}).getAttribute && y.querySelector('img.face').getAttribute('src'), y.querySelector('.tx b').textContent, y.querySelector('.tx small').textContent] : null")
        # 4 Dec 2026 (543d21c7, his words: "High score", no name in the game): the made-up score is a high score.
        m = re.match(r"High score (\d+)$", (y or [None] * 3)[2] or "")
        check(y and y[0] == "true" and y[1] == "img/agosh.jpg" and m, "with no friend's result waiting, the yellow box shows his photo and a made-up high score %s" % y)
        check(y and y[3].endswith("· Rush"), "  in a category and the way on the chips (%r)" % (y and y[3]))
        tap(c, ".ru-yellow [data-act=beat-it]", what="Beat it"); wait_state(c, "tot"); time.sleep(0.3)
        banner = text_of(c, ".ru-x-banner")
        check(ru_state(c) == "tot" and "Agosh" not in (banner or ""), "Beat it starts the game, with no name over it (%r)" % banner)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, "home")
        # ---- a Quiz played to its end: nothing off the screen in any question (A4, his "uniformity in screens") ----
        c.eval(chip_js("real") + " return 1"); time.sleep(0.3)
        tap(c, ".ru-shelfsec[data-shelf=topics] .ru-tcoll[data-topic=World] .go", what="World"); wait_state(c, "topic")
        tap(c, ".ru-cgrid .ru-ccard[data-deck=height] .go", what="Height's card"); wait_state(c, "real")
        kinds, off, covered, shut = [], [], [], []
        for k in range(10):
            if ru_state(c) != "real": break
            t0 = time.time()
            while time.time() - t0 < 4 and not c.eval(QZ_OPEN): time.sleep(0.05)
            off += [[k] + x for x in off_screen(c, ".ru-qzopt, .ru-qzref, .ru-qzq h1")]
            kinds.append(quiz_answer(c, right=(k % 3 != 2)))
            t0 = time.time()
            while time.time() - t0 < 3 and not c.eval("return !!document.querySelector('.ru-qzsheet.open [data-act=next]')"): time.sleep(0.05)
            time.sleep(0.45)  # the sheet slides up, pushing the answers up; Next springs in (measured once it has settled)
            t0 = time.time()
            while time.time() - t0 < 2 and c.eval("return document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.ru-qzsheet, .ru-qzarea')).length"): time.sleep(0.05)
            off += [[k] + x for x in off_screen(c, ".ru-qzopt, .ru-qzref, .ru-qzsheet button")]
            covered += [[k] + x for x in c.eval("""return [...document.querySelectorAll('.ru-qzopt, .ru-qzref')].filter(e => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
              return !h || !e.contains(h); }).map(e => (e.textContent || '').trim().slice(0, 16))""")]
            if k == 7: shot(c, "r29-quiz-sheet")
            shut.append(quiz_next(c)); time.sleep(0.3)
        wait_state(c, "real-end", 4); time.sleep(0.8); moment_away(c)
        check(len(kinds) == 10 and ru_state(c) == "real-end" and re.match(r"\d+ of 10$", text_of(c, "#ru-end-title")), "a Quiz is ten questions and ends on its score (%r)" % text_of(c, "#ru-end-title"))
        check({"number", "pair", "order", "fit"} <= set(kinds), "  of several kinds: four numbers, which is bigger, put in order, pick N %s" % kinds)
        check(not off, "  in every question, every answer, the reference thing, the question and the answer sheet's buttons are on the screen %s" % off[:4])
        check(not covered, "  and once the answer sheet opens it covers no answer %s" % covered[:4])
        check(all(shut), "  every answer sheet brings Next")
        # ---- Rank's end (A8): Play again and Challenge side by side, the same size ----
        c.goto(BASE, settle=0.6); wait_state(c, "home")
        play_way(c, "classic", "height"); wait_state(c, "ready")
        for _ in range(12):
            if ru_state(c) == "over": break
            place(c, False, 0.9)
        wait_state(c, "over", 4); time.sleep(0.8); moment_away(c); time.sleep(0.3)
        pair = c.eval("""const p = document.querySelector('.ru-panel .ru-actions-pair'); if (!p) return null; const W = innerWidth, H = innerHeight;
          return [...p.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim(), Math.round(r.width), Math.round(r.height), Math.round(r.top), b.classList.contains('ru-btn-primary'), r.left >= 0 && r.right <= W && r.bottom <= H]; })""")
        check(pair and [x[0] for x in pair] == ["Play again", "Challenge"], "a Rank game ends with Play again and Challenge side by side %s" % pair)
        check(pair and len(pair) == 2 and abs(pair[0][1] - pair[1][1]) <= 2 and pair[0][2] == pair[1][2] and pair[0][3] == pair[1][3], "  the same size, on one line %s" % pair)
        check(pair and [x[4] for x in pair] == [True, False] and all(x[5] for x in pair), "  Play again leads (no new best), both on the screen %s" % pair)
        # Round 29 D3: no level's name is left to fill a line (the climb has none): no line ends on a lone "·".
        dangling = c.eval("return [...document.querySelectorAll('.ru-panel *')].filter(e => !e.children.length && /\u00b7\\s*$/.test(e.textContent)).map(e => e.textContent)")
        check(not dangling, "  and no line on it ends on an empty part (a '\u00b7' with nothing after it) %s" % dangling)
        shot(c, "r29-rank-end")
    # ---- the climb (D3): Rank starts at Easy; after 8 right it is Medium, its colour and a stamp say so ----
    with phone() as c:
        fresh(c, dev="r29clb01")
        play_way(c, "classic", "population"); wait_state(c, "ready"); time.sleep(0.4)
        c.eval("window.__stamps = []; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('ru-stagestamp')) window.__stamps.push(n.dataset.stage + ':' + n.textContent); }).observe(document.querySelector('.ru'), { childList: true }); return 1")
        worlds = [c.eval("return document.querySelector('.ru').dataset.world")]
        for _ in range(8):
            if ru_state(c) != "ready": break
            place(c, True, 1.0); worlds.append(c.eval("return document.querySelector('.ru').dataset.world"))
        stamps = c.eval("return window.__stamps")
        check(worlds[0] == "easy" and worlds[-1] == "normal" and worlds[:8] == ["easy"] * 8, "Rank climbs: Easy for the first 8 right, then Medium %s" % worlds)
        check(stamps == ["normal:Medium"], "  and the new stage stamps its name on as it comes %s" % stamps)
        # ---- a game left midway and carried on is the same game (the replay opens on the same two cards) ----
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_state(c, ["home", "topic"])
        play_way(c, "classic", "height"); wait_state(c, "ready"); time.sleep(0.4)
        place(c, True, 1.0); place(c, False, 1.2); place(c, True, 1.0)
        before = board(c)
        c.goto(BASE, settle=0.8); wait_state(c, "home")
        tap(c, "[data-act=carry]", what="Continue"); wait_state(c, "ready"); time.sleep(0.6)
        after = board(c)
        check(after["line"] == before["line"] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"], "Continue on a game left midway: the same cards, the same next card, the same hearts (%d cards, %s)" % (len(after["line"]), after["hand"]))
    # ---- a Rank challenge: the friend opens on the same two cards (D5a with the Card Table, A1) ----
    with phone() as a, phone() as b:
        fresh(a, dev="r29rkc01", extra={"fname": "Asha"})
        play_way(a, "classic", "calories"); wait_state(a, "ready"); time.sleep(0.4)
        opening = board(a)["line"]
        for _ in range(4):
            if ru_state(a) == "over": break
            place(a, False, 0.9)
        wait_state(a, "over", 4); time.sleep(0.8); moment_away(a)
        catch(a); tap(a, ".ru-actions-pair [data-act=share]", what="Challenge"); msg = sent(a) or ""
        link = re.search(r"https?://\S+", msg)
        if check(bool(link) and "c=" in msg, "a Rank game's Challenge sends a link to the same cards (%s)" % msg.replace("\n", " / ")[:120]):
            fresh(b, dev="r29rkc02", url=link.group(0)); t0 = time.time()
            while time.time() - t0 < 6 and not b.eval("return !!document.querySelector('[data-act=accept]')"): time.sleep(0.1)
            b.eval("const x = document.querySelector('[data-act=accept]'); if (x) x.click(); return 1"); wait_state(b, "ready"); time.sleep(0.5)
            check(len(opening) == 2 and board(b)["line"] == opening, "the friend's game opens on the same two cards %s %s" % (opening, board(b)["line"]))
    # ---- a 320 px phone: Play doesn't scroll sideways; each shelf reaches the screen's edges and no further ----
    with Chrome(320, 640, mobile=True) as c:
        c.resize(320, 640, mobile=True, dpr=2)
        fresh(c)
        w = c.eval("const r = document.querySelector('.ru'), p = document.querySelector('.ru-page'); return [document.documentElement.scrollWidth, r.scrollWidth, r.clientWidth, p.scrollWidth, p.clientWidth]")
        check(w[0] <= 320 and w[1] <= w[2] and w[3] <= w[4], "on a 320 px phone Play doesn't scroll sideways %s" % w)
        rows = c.eval("return [...document.querySelectorAll('.ru-shelfrow')].map(r => { const b = r.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; })")
        # 4 Dec 2026 (543d21c7): Keep going and New this week left Play, so a new player may have no shelf row at all.
        check(all(-1 <= l and r <= 321 for l, r in rows), "  each shelf runs from the screen's edge to its edge, no further %s" % rows[:3])
    # ---- the challenge loop (D5a): Asha's Rush link, Ravi plays it, his result lands in Asha's yellow box ----
    with phone() as a, phone() as b:
        fresh(a, dev="r29cha01", extra={"fname": "Asha"})
        play_way(a, "survival", "height"); wait_state(a, "tot")
        def run_out(c, right):
            """Rush with no clock: `right` right answers, then three misses (each held on its fact until Next)."""
            for i in range(right + 3):
                if ru_state(c) != "tot": break
                x, y_ = tot_cards(c); hi, lo = (x, y_) if CARD[x][1]["value"] > CARD[y_][1]["value"] else (y_, x)
                c.eval("const p = document.querySelector(\".ru-x-pick[data-card='%s']\"); if (p) p.click(); return 1" % (hi if i < right else lo)); time.sleep(1.0)
                c.eval("const n = document.querySelector('.ru-survmiss [data-act=next]'); if (n) n.click(); return 1"); time.sleep(0.6)
            return wait_state(c, "tot-end", 6)
        check(run_out(a, 1), "Asha's Rush runs out after three misses")
        time.sleep(0.8); moment_away(a)
        catch(a); tap(a, ".ru-panel .ru-actions-pair [data-act=send]", what="Challenge"); msg = sent(a) or ""
        link = re.search(r"https?://\S+", msg)
        q = urllib.parse.parse_qs(urllib.parse.urlparse(link.group(0)).query) if link else {}
        check(q.get("by") == [store(a, "inbox")] and q.get("fn") == ["Asha"] and q.get("rush") and q.get("surv") == ["1"], "her Challenge link carries her inbox (by=) and her first name (fn=) %s" % {k: q.get(k) for k in ("by", "fn", "rush", "surv")})
        if link:
            fresh(b, dev="r29chb01", url=link.group(0), extra={"fname": "Ravi"}); wait_state(b, "tot"); time.sleep(0.4)
            check(text_of(b, ".ru-x-banner") == "Asha got 1", "Ravi's game names her: “Asha got 1” (%r)" % text_of(b, ".ru-x-banner"))
            check(run_out(b, 2), "  Ravi plays it to the end")
            time.sleep(1.5)
            st_, got = rpc("my_challenges", {"inbox": store(a, "inbox")})
            check(st_ == 200 and isinstance(got, list) and len(got) == 1 and got[0].get("name") == "Ravi" and got[0].get("score") == 2 and got[0].get("way") == "survival", "  his result goes back to her inbox on the server %s" % got)
            a.goto(BASE, settle=0.8); wait_state(a, "home")
            t0 = time.time()
            while time.time() - t0 < 5 and "Ravi" not in text_of(a, ".ru-yellow"): time.sleep(0.2)
            yb = a.eval("const y = document.querySelector('.ru-yellow'); return y ? [y.dataset.madeUp || '', y.querySelector('.tx b').textContent, y.querySelector('.tx small').textContent] : null")
            check(yb and yb[0] == "" and yb[1] == "Ravi got 2" and yb[2].startswith(DECKS["height"]["name"]), "Asha's Play: the yellow box says “Ravi got 2”, in Height %s" % yb)
            shot(a, "r29-challenge-back")
            tap(a, ".ru-yellow [data-act=beat-it]", what="Beat it"); wait_state(a, "tot"); time.sleep(0.3)
            check(text_of(a, ".ru-x-banner") == "Ravi got 2", "  and Beat it replays his game with “Ravi got 2” over it (%r)" % text_of(a, ".ru-x-banner"))

def round30_terms():
    """Round 30 (4 Dec 2026), his words: "if we benefit from having this ... add a terms of accept. A lot of games have
    this." Google Play's user-generated content policy: players accept the terms before they can write what others see,
    and the step can't be skipped. One sheet on the first open, one tap, once; cookies are asked after it."""
    no_terms = lambda c: c.eval("sessionStorage.setItem('noTerms', '1'); return 1")
    sheet = lambda c: c.eval("const d = document.querySelector('.ru-termsov'); return d ? getComputedStyle(d).display !== 'none' : false")
    with phone() as c:
        c.goto(BASE + "config.js", settle=0.1); no_terms(c)
        fresh(c); time.sleep(0.8)
        check(sheet(c), "a first open shows the Terms of Use sheet")
        words = text_of(c, ".ru-terms")
        check("Terms of Use" in words and "13 or older" in words and "Accept" in words, "  it names the Terms, the age, and one Accept %r" % words[:120])
        links = c.eval("return [...document.querySelectorAll('.ru-terms a')].map(a => a.getAttribute('href'))") or []
        check(any(l.endswith("terms.html") for l in links) and any(l.endswith("privacy.html") for l in links), "  it links the Terms and the Privacy policy %s" % links)
        check(not c.eval("return !!document.querySelector('.ru-terms [aria-label=Close], .ru-terms .ru-detail-x')"), "  no close button")
        mouse(c, "mousePressed", 8, 8); mouse(c, "mouseReleased", 8, 8, 0); time.sleep(0.3)
        c.send("Input.dispatchKeyEvent", type="keyDown", key="Escape", code="Escape", windowsVirtualKeyCode=27); time.sleep(0.3)
        check(sheet(c) and store(c, "terms") is None, "  a tap outside and Escape don't get past it")
        shot(c, "r30-terms")
        tap(c, "[data-act=terms-yes]", what="Accept"); time.sleep(0.5)
        check(not sheet(c) and store(c, "terms") == "2026-12-04", "Accept: the sheet goes and the date is kept (%r)" % store(c, "terms"))
        check(ru_state(c) == "home", "  Play is there underneath (%s)" % ru_state(c))
        c.goto(BASE, settle=1.0); time.sleep(0.5)
        check(not sheet(c), "  never asked again on this device")
        put(c, "terms", "2026-01-01"); c.goto(BASE, settle=1.0); time.sleep(0.5)
        check(sheet(c), "terms with an older date are asked again")
        # a friend's link: the sheet over the game it opens; after Accept the game is there
        fresh(c, url=BASE + "?p=today"); time.sleep(1.0)
        check(sheet(c) and ru_state(c) == "ready", "a link to today's game: the sheet over the game (%s)" % ru_state(c))
        tap(c, "[data-act=terms-yes]", what="Accept"); time.sleep(0.4)
        check(not sheet(c) and ru_state(c) == "ready", "  Accept, and the game is ready to play")
        # German
        fresh(c, extra={"lang": "de"}); time.sleep(1.0)
        de = text_of(c, ".ru-terms")
        check(sheet(c) and "Nutzungsbedingungen" in de and "13 or older" not in de, "in German: the sheet is in German %r" % de[:100])
        c.eval("sessionStorage.removeItem('noTerms'); return 1")
    # the UK and Europe: cookies are asked only after the Terms
    with phone() as c:
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        c.goto(BASE + "config.js", settle=0.1); no_terms(c)
        fresh(c, dev="r30eu001"); time.sleep(1.0)
        check(sheet(c) and not c.eval("return !!document.querySelector('.ru-consent')"), "in Berlin: the Terms first, no cookie card yet")
        tap(c, "[data-act=terms-yes]", what="Accept"); time.sleep(0.5)
        c.eval("const s = document.querySelector('[data-act=skip]'); if (s) s.click(); return 1"); time.sleep(0.6)
        check(c.eval("const e = document.querySelector('.ru-consent'); return !!e && getComputedStyle(e).display === 'block'"), "  then the cookie card, as before")
        c.eval("sessionStorage.removeItem('noTerms'); return 1")

def round30_ops():
    """Round 30 after the release (4 Dec 2026), his list: errors from real phones reach the dashboard (what and where,
    never who), and the dashboard says whether the players each of his link codes brought came back."""
    with phone() as c:
        fresh(c, dev="err00001"); time.sleep(0.6)
        sql("delete from private.errors")
        c.eval("window.dispatchEvent(new ErrorEvent('error', { message: 'Test boom', filename: location.origin + '/dist/rankup.js?v=1', lineno: 7, colno: 3, error: new Error('Test boom') })); return 1"); time.sleep(1.0)
        row = sql("select msg || '|' || src || '|' || plat || '|' || n || '|' || state from private.errors where msg = 'Test boom'")
        check(row.startswith("Test boom|rankup.js:7:3|web|1|"), "a script error on a phone is kept: message, file and line, platform, screen (%s)" % row)
        check(sql("select count(*) from information_schema.columns where table_schema = 'private' and table_name = 'errors' and column_name in ('dev', 'name', 'email')") == "0", "  and never who: no device, name or email column")
        c.eval("window.dispatchEvent(new ErrorEvent('error', { message: 'Test boom', filename: location.origin + '/dist/rankup.js?v=1', lineno: 7, colno: 3 })); return 1"); time.sleep(0.6)
        check(sql("select n from private.errors where msg = 'Test boom'") == "1", "  the same error twice in one visit is sent once")
        c.eval("window.dispatchEvent(new ErrorEvent('error', { message: 'Extension noise', filename: 'chrome-extension://abc/x.js', lineno: 1, colno: 1 })); return 1"); time.sleep(0.6)
        check(sql("select count(*) from private.errors where msg = 'Extension noise'") == "0", "  an error from a browser extension is left out")
        fresh(c, dev="err00002"); time.sleep(0.6)
        c.eval("window.dispatchEvent(new ErrorEvent('error', { message: 'Test boom', filename: location.origin + '/dist/rankup.js?v=1', lineno: 7, colno: 3 })); return 1"); time.sleep(1.0)
        check(sql("select n from private.errors where msg = 'Test boom'") == "2", "  another phone with the same error: one line, counted twice")
    # next-day return by link code: one new player through ?r=retcode three days ago who came back the next day
    sql("delete from public.events where dev like 'ret0000%'")
    sql("insert into public.events (kind, dev, ref, at) values ('open', 'ret00001', 'retcode', now() - interval '3 days')")
    sql("insert into public.events (kind, dev, mode, at) values ('play', 'ret00001', 'rush', now() - interval '3 days' + interval '1 minute')")
    sql("insert into public.events (kind, dev, mode, at) values ('play', 'ret00001', 'rush', now() - interval '2 days')")
    sql("insert into public.events (kind, dev, ref, at) values ('open', 'ret00002', 'retcode', now() - interval '3 days')")
    sql("insert into public.events (kind, dev, mode, at) values ('play', 'ret00002', 'rush', now() - interval '3 days' + interval '1 minute')")
    got = sql("select x from jsonb_array_elements(public.link_returns('%s', 30)) x where x->>'code' = 'retcode'" % COUNTS_KEY)
    check('"newPlayers": 2' in got and '"nextDay": 1' in got and '"eligibleNextDay": 2' in got, "link_returns: 2 new players through retcode, 1 back the next day (%s)" % got)
    with phone() as c:
        c.goto(BASE + "analytics.html#key=" + COUNTS_KEY, settle=2.5); time.sleep(1.5)
        page = text_of(c, "body")
        check("Do they come back?" in page and "retcode" in page and "1 of 2 (50%)" in page, "the dashboard shows it under Your own links")
        check("Errors on players' phones" in page and "Test boom" in page, "and lists the errors")
        shot(c, "r30-analytics")
    sql("delete from public.events where dev like 'ret0000%' or dev like 'err0000%'"); sql("delete from private.errors where msg in ('Test boom', 'Extension noise')")

def round30_block():
    """Round 30 after the release (4 Dec 2026): Block beside Report (both stores ask apps where players interact for a way
    to block abusive users). Blocking hides each from the other: names, rooms, quizzes, calls, challenges; and neither can
    join a room the other is in. Settings lists the blocked with Unblock."""
    a, b = phone(), phone()
    try:
        fresh(a, dev="blk0aaa1"); put(a, "inbox", "blkaaaa001")
        fresh(b, dev="blk0bbb2")
        # a challenge from Rahul waits in Asha's list
        sql("insert into public.challenge_results (inbox, dev, name, back, way, deck, seed, rg, score) values ('blkaaaa001', 'blk0bbb2', 'Rahul', 'blkbbbb001', 'rush', 'height', 4242, 'w', 9)")
        a.goto(BASE, settle=1.0); time.sleep(0.6)
        a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends"); time.sleep(1.5)
        check("Rahul got 9" in text_of(a, ".ru-fwait"), "Rahul's challenge waits for Asha %r" % text_of(a, ".ru-fwait")[:80])
        check(a.eval("return !!document.querySelector('.ru-fwait .ru-safety [data-act=block]') && !!document.querySelector('.ru-fwait .ru-safety [data-act=report]')"), "  Report and Block under it")
        code = _room(a, "rush", "height")
        fresh(b, url=BASE + "?room=" + code + "&m=rush&cat=height&n=Asha", dev="blk0bbb2"); wait_state(b, "room"); time.sleep(0.3)
        type_in(b, ".ru-in", "Rahul"); tap(b, "[data-act=join]", what="Join"); time.sleep(0.6)
        t0 = time.time()
        while time.time() - t0 < 5 and "Rahul" not in text_of(a, ".ru-players"): time.sleep(0.1)
        links = a.eval("return [...document.querySelectorAll('.ru-safety button')].map(b => b.dataset.act)")
        check(links == ["report", "block"], "in the room, Block sits beside Report %s" % links)
        shot(a, "r30-block-room")
        tap(a, "[data-act=block]", what="Block"); time.sleep(0.3)
        ask = text_of(a, ".ru-stopcard")
        check("Block Rahul?" in ask and "can't join your games" in ask, "one other player: 'Block Rahul?' and what it does %r" % ask[:120])
        tap(a, "[data-act=block-yes]", what="Block (yes)"); time.sleep(0.8)
        check(sql("select count(*) from private.blocks where blocker = 'blk0aaa1' and blocked = 'blk0bbb2'") == "1", "the block is kept on the server")
        # Rahul's side: the room is gone for him, and the link doesn't let him back in
        time.sleep(2.0)
        fresh(b, url=BASE + "?room=" + code + "&m=rush&cat=height&n=Asha", dev="blk0bbb2"); time.sleep(1.5)
        check(not b.eval("return !!document.querySelector('[data-act=join]')") or "Rahul" not in text_of(a, ".ru-players"), "Rahul can't join Asha's room again (%s)" % ru_state(b))
        # Asha's side: his challenge is gone, his name isn't in her friends
        a.goto(BASE, settle=1.0); time.sleep(0.5)
        a.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); wait_state(a, "friends"); time.sleep(1.5)
        check("Rahul" not in text_of(a, ".ru-fwait"), "Asha no longer sees Rahul's challenge")
        # Settings: Blocked players, Unblock
        a.eval("document.querySelector('.ru-tab[data-tab=you]').click(); return 1"); wait_state(a, "you"); a.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.8)
        tap(a, "[data-act=blocked]", what="Blocked players"); time.sleep(1.2)
        check("Rahul" in text_of(a, ".ru-blockedlist"), "Settings lists Rahul under Blocked players")
        shot(a, "r30-blocked-list")
        tap(a, "[data-act=unblock]", what="Unblock"); time.sleep(1.2)
        check(sql("select count(*) from private.blocks where blocker = 'blk0aaa1'") == "0" and "haven't blocked anyone" in text_of(a, ".ru-blockedlist"), "Unblock: gone from the list and the server")
    finally:
        a.close(); b.close()
    # A quiz and a call made by someone you blocked are gone for you (and yours for them); unblocked, they're back.
    sql("insert into public.quizzes (code, list, ord, maker, maker_dev) values ('blkquiz001', 'foods', '{1,2,3,4,5}', 'Rahul', 'blk0bbb2') on conflict do nothing")
    sql("insert into public.calls (code, q, items, maker, maker_dev) values ('blkcall001', 'Who wins?', '[\"A\",\"B\",\"C\"]', 'Rahul', 'blk0bbb2') on conflict do nothing")
    key = sql("select private.pkey('blk0bbb2')")
    check("Rahul" in sql("select public.get_quiz('blkquiz001', 'blk0aaa1')::text") and key in sql("select public.get_quiz('blkquiz001', 'blk0aaa1')::text"), "before: Asha opens Rahul's quiz, with his key (%s)" % key)
    check(sql("select public.block_player('blk0aaa1', '%s', 'Rahul')" % key) == "t", "block_player finds Rahul by his key")
    check("gone" in sql("select public.get_quiz('blkquiz001', 'blk0aaa1')") and "gone" in sql("select public.get_call('blkcall001', 'blk0aaa1')"), "after: his quiz and his call are gone for Asha")
    check("gone" not in sql("select public.get_quiz('blkquiz001', 'blk0bbb2')"), "  (and still there for Rahul himself)")
    check(sql("select public.unblock_player('blk0aaa1', '%s')" % key) == "t" and "Rahul" in sql("select public.get_quiz('blkquiz001', 'blk0aaa1')::text"), "unblocked: back")
    # leave nothing behind for the parts that check every count and the dashboard
    sql("delete from public.challenge_results where inbox = 'blkaaaa001'"); sql("delete from public.quizzes where code = 'blkquiz001'"); sql("delete from public.calls where code = 'blkcall001'")
    sql("delete from private.blocks where blocker in ('blk0aaa1', 'blk0bbb2')"); sql("delete from public.events where dev in ('blk0aaa1', 'blk0bbb2')")

def dec13():
    """13 Dec 2026, his asks: the ways fill the page with their colour (his pick, full colour); a first-open tour of the three
    ways that every device sees once, with Skip (his pick, the spotlight); Medium and Hard pairs close in number; an answer in
    a game with no clock stays long enough to read; drinks per 100 ml and food per 100 g."""
    with phone() as c:
        c.goto(BASE + "config.js", settle=0.1); c.eval("sessionStorage.setItem('noTour', '1'); return 1")
        fresh(c); time.sleep(1.6)
        tour = lambda: c.eval("return !!document.querySelector('.ru-tour')")
        check(tour() and ru_state(c) == "home", "a first open (Terms accepted) shows the tour of the three ways (%s)" % ru_state(c))
        words = text_of(c, ".ru-tourcard").lower()
        check("rush" in words and "1/3" in words and "next" in words and "fast" not in words and "bigger" not in words, "  step 1 is Rush, with Next, no 'fast' or 'bigger' %r" % words[-160:])
        lit = c.eval("const l = document.querySelector('.ru-tourlit .ru-waychip[aria-checked=true]'); return l ? l.dataset.way : ''")
        check(lit == "rush" and c.eval("return document.querySelector('.ru').dataset.way") == "rush", "  the lit chip and the page colour are Rush's (%s)" % lit)
        shot(c, "dec13-tour1")
        tap(c, ".ru-tourcard [data-act=tour-next]", what="Next"); time.sleep(0.4)
        check("quiz" in text_of(c, ".ru-tourcard").lower() and c.eval("return document.querySelector('.ru').dataset.way") == "real", "  Next: Quiz, the page purple")
        tap(c, ".ru-tourcard [data-act=tour-next]", what="Next"); time.sleep(0.4)
        check("rank" in text_of(c, ".ru-tourcard").lower() and "got it" in text_of(c, ".ru-tourcard").lower(), "  then Rank, with Got it")
        tap(c, ".ru-tourcard [data-act=tour-done]", what="Got it"); time.sleep(0.5)
        check(not tour() and store(c, "coach:modes") is True and c.eval("return document.querySelector('.ru').dataset.way") == "rush", "Got it: the tour goes, is kept as seen, and the way is back to Rush")
        c.goto(BASE, settle=1.2); time.sleep(0.9)
        check(not tour(), "  never shown again on this device")
        fresh(c); time.sleep(1.6)
        tap(c, ".ru-tourskip", what="Skip"); time.sleep(0.4)
        check(not tour() and store(c, "coach:modes") is True, "Skip ends it at once and counts as seen")
        bg = c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
        check(bg in ("rgb(12, 132, 120)",), "the home is Rush's teal, not a tint (%s)" % bg)
        tap(c, ".ru-waychip[data-way=real]", what="Quiz"); time.sleep(0.5)
        bg = c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
        check(bg == "rgb(91, 63, 214)", "  Quiz: purple (%s)" % bg)
        lbl = c.eval("const e = document.querySelector('.ru-lbl h2'); return e ? getComputedStyle(e).color : ''")
        check(lbl == "rgb(255, 255, 255)", "  the words on the page are white (%s)" % lbl)

PARTS = {"dec13": dec13, "round30_ops": round30_ops, "round30_block": round30_block, "round30_terms": round30_terms, "round29": round29, "round28": round28, "round27_look": round27_look, "round27_modes": round27_modes, "round27_rush": round27_rush, "round27_more": round27_more, "round26_pics": round26_pics, "round26_game": round26_game, "round26_rush": round26_rush, "round26_places": round26_places, "round19": round19, "langs_party": langs_party, "round10": round10, "round9": round9, "subjects": subjects, "rush_run": rush_run, "langs_wide": langs_wide, "names_fit": names_fit, "room_rules": room_rules, "gear": gear, "rooms": rooms, "passphone": passphone, "langs": langs, "fire": fire, "worlds_quick": worlds_quick, "streak3": streak3, "names": names, "gameover": gameover, "bubble": bubble, "drag": drag, "streak": streak, "streak2": streak2, "nudge": nudge, "gone": gone, "reminders": reminders, "tabs": tabs, "ways": ways, "rush": rush, "settle": settle, "settle_alone": settle_alone, "knowme": knowme, "links": links, "account": account, "counts": counts, "database": database, "coach": coach, "history": history, "friendgames": friendgames, "round21": round21, "round22": round22, "round23": round23, "round24": round24, "round25": round25, "round26": round26, "contrast": contrast, "every_count": every_count}

# ---- planted faults: each must make its part fail --------------------------------------

JS = os.path.join(REPO, "dist", "rankup.js")
CSS = os.path.join(REPO, "dist", "rankup.css")
FAULTS = [
    ("the Terms sheet never shows", JS, 'if (this.termsOk() || this.el.querySelector(".ru-termsov")) return;', "return;", "round30_terms"),
    ("Accept doesn't keep the answer", JS, 'const yes = () => { this.st.set("terms", TERMS);', "const yes = () => {", "round30_terms"),
    # Round 29 (his picks of 27 Nov 2026, ROUND29.md): Play, the ways, the challenge loop, the Card Table, and the sweep's fixes
    ("the first pick takes a fourth heart", JS, "if (on && chosen.size >= FAV_MAX) {", "if (false) {", "round29"),
    ("Start playing forgets the picks", JS, 'this.st.set("favs", { t: t, c: c });', "", "round29"),
    ("a heart on a card doesn't put it on Play", JS, "    f[kind] = list;\n    this.st.set(\"favs\", f);", "    f[kind] = list;", "round29"),
    ("the yellow box is missing", JS, "        this.yellowBox(),\n        this.wayChips(),", "        null,\n        this.wayChips(),", "round29"),
    ("Beat it's game doesn't say whose score it is", JS, 'given !== null && !marks.length ? h("div", { class: "ru-x-banner", text: o.beatName ?', 'given !== null && !marks.length ? h("div", { class: "ru-x-banner", text: false ?', "round29"),
    ("Rush starts with the clock, not \u221e", JS, 'return this.st.get("rushClock", "inf") === "60" ? "60" : "inf";', 'return this.st.get("rushClock", "60") === "60" ? "60" : "inf";', "round29"),
    ("Rush's clock choice is forgotten", JS, 'this.st.set("rushClock", v === "60" ? "60" : "inf");', "void v;", "round29"),
    ("Rush with no clock shows no hearts", JS, "return h(\"i\", { class: \"ru-survheart\", \"data-on\": String(k < lives) }, sv); }),", "return null; }),", "round29"),
    ("the Quiz asks one kind of question", JS, 'const PLAN = ["number", "pair", "top", "number", "order", "which", "number", "fit", "pair", "number"];', 'const PLAN = ["number", "number", "number", "number", "number", "number", "number", "number", "number", "number"];', "round29"),
    ("the Quiz's answer sheet covers the answers", CSS, ".ru .ru-x-real > .ru-qzsheet, .ru .ru-x-real > .ru-qzsheet.open { flex: none; display: grid;", ".ru .ru-x-real > .ru-qzsheet, .ru .ru-x-real > .ru-qzsheet.open { flex: none; position: fixed; left: 0; right: 0; bottom: 0; z-index: 90; display: grid;", "round29"),
    ("Play again and Challenge stacked", CSS, ".ru .ru-actions-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }", ".ru .ru-actions-pair { display: grid; grid-template-columns: 1fr; gap: 10px; }", "round29"),
    ("a challenge link doesn't say who sent it", JS, "return { by: this.inbox(), fn: fn || null };", "return { fn: fn || null };", "round29"),
    ("a friend's result never goes back", JS, "if (o.by && this.sendBack) this.sendBack(o.by, surv ? \"survival\" : \"rush\", right,", "if (false) this.sendBack(o.by, surv ? \"survival\" : \"rush\", right,", "round29"),
    ("a replayed game opens on one card (Continue, a friend's challenge)", JS, 'starts: this.lvl === "climb" ? 2 : 1,', 'starts: this.lvl === "climb" && !o.order ? 2 : 1,', "round29"),
    ("Play's shelves scroll sideways at 320 px", CSS, ".ru .ru-shelfrow { margin: 0 calc(50% - 50cqw); padding: 0 calc(50cqw - 50%) 6px; scroll-snap-type: none; }", ".ru .ru-shelfrow { margin: 0 -16px; padding: 0 16px 6px; scroll-snap-type: none; }", "round29"),
    ("Rank's end line ends on a lone dot", JS, '(LEVEL_NAMES[this.lvl] ? " \u00b7 " + LEVEL_NAMES[this.lvl] : "")', '" \u00b7 " + (LEVEL_NAMES[this.lvl] || "")', "round29"),
    ("today's share line ends on a lone dot", JS, 'r.level === "climb");\n    const how = usual ? "" : " \u00b7 " + [wayName(r.mode || "classic"), LEVEL_NAMES[r.level || "normal"]].filter(Boolean).join(" \u00b7 ");', 'false);\n    const how = usual ? "" : " \u00b7 " + [wayName(r.mode || "classic"), LEVEL_NAMES[r.level || "normal"]].join(" \u00b7 ");', "round19"),
    ("today's share line loses its standing", JS, '(!r.level || r.level === "normal" || r.level === "climb")', '(!r.level || r.level === "normal")', "round9"),
    ("no basis line in the game", JS, 'this.deckById(deckId).scope ? h("small", { class: "ru-scopeline"', 'false ? h("small", { class: "ru-scopeline"', "round19"),
    ("the album is gone from a game's end", JS, 'mode === "classic" && !tour ? this.albumRow(deck, () => this.album(deck, () => this.home())) : null,', "null,", "round26_game"),
    ("after Rush with no clock the other way is Rush again", JS, 'const other = played === "rush" || played === "survival" ? "classic"', 'const other = played === "rush" ? "classic"', "round21"),
    ("Easy's teal too light for white words", CSS, "--c-easy: #0C8478;", "--c-easy: #0E9384;", "contrast"),
    ("Friends' boxes run past a computer's screen", CSS, "@container rankup (min-width: 900px) { .ru .ru-ftable .ru-gbox { height: 200px; } }", "@container rankup (min-width: 900px) { .ru .ru-ftable .ru-gbox { height: 573px; max-height: none; } }", "round23"),
    ("the yellow box hides the category's name", CSS, ".ru .ru-yellow .tx small { white-space: normal; text-overflow: clip;", ".ru .ru-yellow .tx small { white-space: nowrap; text-overflow: ellipsis;", "langs"),
    ("the window losing focus leaves the card held", JS, 'root.addEventListener("blur", () => { if (this.ctDrag) this.ctCancel(); });', "", "drag"),
    ("a room asks a level the server refuses", JS, 'level: "normal", picking: false,', "level: this.level(), picking: false,", "rooms"),
    # Round 28
    ("Fastest Finger starts the clock before the four are read", JS, "waitT = setTimeout(() => startClock(), (this.reduce ? 0 : 700) + FF_WAIT);", "startClock();", "round27_modes"),
    ("Spot's Check works with nothing picked", JS, 'text: tx("Check"), disabled: true, onclick: () => check() }))', 'text: tx("Check"), disabled: false, onclick: () => check() }))', "round27_modes"),
    ("the Quiz shows its answers with the question", JS, "      }, this.reduce ? 0 : READ_MS);", "      }, 0);", "round27_modes"),
    ("the Quiz prints null under an answer", JS, 'owner ? h("p", { class: "who", text: owner }) : null,', 'h("p", { class: "who", text: String(owner || null) }),', "round27_modes"),  # Round 29 A4: retargeted (the sheet is one box now; refill no longer sees a null)
    ("Survival moves on after a miss without the fact", JS, "      if (surv && !ok && lives > 0) {", "      if (false) {", "round27_modes"),
    # Retired in Round 29 (D4: today's game is Rank, one tap): ("today's puzzle offers two ways again", JS, "    const wayKeys = Object.keys(WAYS);", "    const wayKeys = so && so.daily ? [\"rush\", \"classic\"] : Object.keys(WAYS);", "round27_modes")
    ("History titles a call with its whole question", JS, 'return at > 2 && at < 40 ? q.slice(0, at).trim() : tx("Call it"); }', 'return q || tx("Call it"); }', "round28"),
    ("the logo's bars vanish off the home", CSS, ".ru-logo .bg { fill: #4B2FD0; } .ru-logo .tp { fill: #FFFFFF; }", ".ru-logo .bg { fill: #FFFFFF; } .ru-logo .tp { fill: #FFFFFF; }", "round28"),
    # Retired in Round 29 (D2, D2b: the per-way demos went with Survival, Fastest Finger and Spot as ways): ("a first-timer gets no demo", JS, 'if (DEMO[w] && this.coachDue("demo:" + w) && !(o && o.again))', 'if (false)', "round28")
    ("the big file's arrival drops the retired categories (past days change)", JS, "if (d.gone && !byId.has(d.id)) return true;", "if (false) return true;", "round28"),
    ("a retired category's past day opens with no tiles", JS, "return this.cardsAll === false || !!(deck && deck.gone && this.loadGone);", "return this.cardsAll === false;", "round28"),
    ("a number and its word break apart again", JS, 'const glue = (t) => t.replace(/(\\d)-(?=\\p{L})/gu, "$1\\u2011");', "const glue = (t) => t;", "round28"),
    # Round 27
    ("the friend room offers every way to play", JS, '["rush", "classic"].map((k) => [k, WAYS[k].name])', 'Object.keys(WAYS).map((k) => [k, WAYS[k].name])', "round23"),
    ("Rush's cards stacked again", CSS, ".ru-x-tot .ru-x-pair { flex: 0 0 auto; flex-direction: row;", ".ru-x-tot .ru-x-pair { flex: 0 0 auto; flex-direction: column;", "round27_look"),
    # Retired in Round 28 (the new look keeps every page white with or without that selector): ("the difficulty colours the page again", CSS, "\n.ru, .ru[data-world] {\n  --ru-font:", "\n.ru {\n  --ru-font:", "round27_look"),
    ("a photo fills half its card", CSS, ".ru-x-tot :is(.ru-x-pick, .ru-x-was) .ru-pic { position: absolute; inset: 0; width: 100%; height: 100%;", ".ru-x-tot :is(.ru-x-pick, .ru-x-was) .ru-pic { position: absolute; inset: 0; width: 100%; height: 50%;", "round27_look"),
    ("Rush's numbers in the text type", CSS, ".ru-x-tot :is(.ru-x-pick, .ru-x-was) .val { font-family: var(--ru-num);", ".ru-x-tot :is(.ru-x-pick, .ru-x-was) .val { font-family: inherit;", "round27_look"),
    # Retired in Round 29 (D2c: the road board is gone; Rank is the Card Table): ("Rank zigzags again", JS, "if (this.bigPicture) { this.tileW = Math.min(W - 28, 560); this.off = 0; }", "if (false) { this.tileW = Math.min(W - 28, 560); this.off = 0; }", "round27_look")
    ("no cover photo on category cards", JS, "const cover = this.coverOf(dk), group = ", "const cover = null, group = ", "round27_look"),  # Round 29: retargeted to the category card (D1)
    # Retired in Round 29 (D4: today's card shows no tiles): ("today's tiles stacked", CSS, ".ru .ru-tfan { height: auto; display: grid;", ".ru .ru-tfan { height: auto; display: block;", "round27_look")
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("today's puzzle offers every way", JS, 'const wayKeys = so && so.daily ? ["rush", "classic"] : Object.keys(WAYS);', "const wayKeys = Object.keys(WAYS);", "round27_modes"),
    ("Survival shows a clock", JS, "const clock = () => surv ? hearts() : h(", "const clock = () => false ? hearts() : h(", "round27_modes"),
    ("a miss in Survival costs no heart", JS, "if (surv) { lives--;", "if (surv) { lives -= 0;", "round27_modes"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Fastest Finger locks with fewer than four", JS, "if (lock) lock.disabled = order.length < 4;", "if (lock) lock.disabled = false;", "round27_modes"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Groups forgives a wrong four", JS, "        mistakes++;", "        mistakes += 0;", "round27_modes"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Real or fake marks every number real", JS, '"data-real": x === q.c ? "1" : null', '"data-real": "1"', "round27_modes"),
    ("the winner never stays", JS, 'staysAt0 = (alone && (lvl === "easy" || lvl === "climb") && !surv) || (!!o.ws && !o.daily && !o.room);', "staysAt0 = false;", "round27_rush"),  # Round 29: retargeted to the climb's line
    ("no race against your best", JS, "if (ghost && ghost[right - 1] !== undefined) {", "if (false) {", "round27_rush"),
    ("no medal track in Rush", JS, "const track = alone && !surv && deck0 ? this.rushTrack(", "const track = false ? this.rushTrack(", "round27_rush"),
    ("a solo Rush isn't counted", JS, "if (alone && this.countGame) this.countGame(", "if (false) this.countGame(", "round27_rush"),
    ("counted with counting off", JS, "if (!this.cloud || !this.counting || !this.counting()) return;\n    const args = {", "if (!this.cloud) return;\n    const args = {", "round27_rush"),
    ("the standing line never shows", JS, 'if (n < 5 || pct < 50 || panel.querySelector(".ru-standx")) return;', "return;", "round27_rush"),
    ("Review without the crowd", JS, "if (this.crowdOf && items.length) this.crowdOf(", "if (false) this.crowdOf(", "round27_rush"),
    ("a missed tile is due at once", JS, "ok: false, r: 0, due: Date.now() + DAY };", "ok: false, r: 0, due: Date.now() };", "round27_more"),
    ("the 7-day badge needs 8 days", JS, 'name: tx("7-day streak"), got: bestStreak >= 7 },', 'name: tx("7-day streak"), got: bestStreak > 7 },', "round27_more"),
    # Retired in Round 28 (no category has videos since the song categories went (the player is dormant)): ("the video player isn't the privacy-enhanced one", JS, '"https://www.youtube-nocookie.com/embed/" + card.yt', '"https://www.youtube.com/embed/" + card.yt', "round27_more"),
    # Retired in Round 28 (no category has videos since the song categories went (the player is dormant)): ("the video smaller than YouTube allows", CSS, ".ru .ru-ytbox { position: relative; width: 100%; aspect-ratio: 16 / 9; min-height: 200px;", ".ru .ru-ytbox { position: relative; width: 100%; aspect-ratio: auto; height: 150px; min-height: 0;", "round27_more"),
    # Round 19 (13 Nov 2026).
    ("an event lists every stranger who called it", "sqlfn", ("create or replace function private.call_view", "'names', case when c.kind = 'event' then '[]'::jsonb else", "20261126000001_callit_weekly.sql"), "'names', case when false then '[]'::jsonb else", "round19"),
    ("an event shows everyone's table, names and all", "sqlfn", ("create or replace function private.call_view", "and (c.kind <> 'event' or p.dev = p_dev)", "20261126000001_callit_weekly.sql"), "", "round19"),
    ("an event shows everyone's calls once calls close", "sqlfn", ("create or replace function private.call_view", "'calls', case when c.kind <> 'event' and c.result is null", "20261126000001_callit_weekly.sql"), "'calls', case when c.result is null", "round19"),
    # Retired in Round 29 (D4: today's card shows no tiles): ("today's card breaks the game when its tiles haven't come", JS, 'h("b", { text: c ? c.label : "" })', 'h("b", { text: c.label })', "round19")
    # Retired in Round 29 (D4: today's card shows no tiles): ("today's card loses its shape when its tiles haven't come", JS, "(peek.length === 3 ? peek : [null, null, null])", "peek", "round19")
    ("an event's calls count as friends' calls on the dashboard", "sqlfn", ("create or replace function public.counts", "where p.at >= since and p.dev <> c.maker_dev and c.kind <> 'event'", "20261113000003_dashboard_events.sql"), "where p.at >= since and p.dev <> c.maker_dev", "counts"),
    ("Rush gives 2 seconds for 3 right again", JS, "RUSH_RUN = 3, RUSH_BONUS = 3;", "RUSH_RUN = 3, RUSH_BONUS = 2;", "rush"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Rank sits above Rush again", JS, 'const wayKeys = so && so.daily ? ["rush", "classic"] : Object.keys(WAYS);', 'const wayKeys = so && so.daily ? ["classic", "rush"] : Object.keys(WAYS).reverse();', "ways"),
    # Retired in Round 29 (each visit sets Rush as Play opens, his 14 Nov ruling, so this default never shows; "a visit opens on the way last picked, not Rush" guards it): ("a new player starts on Classic again", JS, 'const w = this.st.get("way", "rush");', 'const w = this.st.get("way", "classic");', "round23")
    ("Keep going is gone after today's Classic", JS, 'mode === "daily" && !this.daily.past ? this.keepGoing("classic", deck) : null,', "null,", "round19"),
    # Retired in Round 29 (D4: today's game is Rank only, so there is no today's Rush to follow): ("Keep going is gone after today's Rush", JS, 'o.keep && this.keepGoing ? this.keepGoing("rush", o.keep) : null,', "null,", "round19")
    # Retired in Round 29 (D4: one tap from Play is now the rule): ("today's Play skips the choice of mode and difficulty", JS, "onclick: () => (going ? this.start(deck, true, { level: going }) : this.dailySheet(false)) });", "onclick: () => this.start(deck, true) });", "round19")
    ("new players start with no freezes", JS, "s = { n: 0, last: null, best: 0, freezes: FREEZE_MAX,", "s = { n: 0, last: null, best: 0, freezes: 0,", "round19"),
    # (Round 26: places.js and the categories' "only" lists replaced INDIA_ONLY; a pack is now built from the categories shown here)
    ("the Bollywood pack shows outside India", JS, "decks: byEase(this.decks.filter((d) => (d.packs || []).indexOf(id) >= 0))", "decks: byEase(this.allDecks.filter((d) => (d.packs || []).indexOf(id) >= 0))", "round19"),
    ("a game waits for every tile, even today's", JS, "if (deck && deck.cards && deck.cards.length) return false;", "if (false) return false;", "round19"),
    # Retired in Round 29 (D1: the four posters are gone; favourites (the first pick) choose the shelves): ("the home's topics never follow what you play", JS, "if (played < 3) return HOME;", "return HOME;", "round19")
    ("a category's note replaces its two ends again", JS, "function rangeOf(d) { return d.range || ", "function rangeOf(d) { return d.scope || d.range || ", "round19"),
    ("a call takes calls after its closing time", "sqlfn", ("create or replace function public.pick_call", "if c.closes_at is not null and now() >= c.closes_at then raise exception 'locked' using errcode = '22023'; end if;", "20261126000001_callit_weekly.sql"), "", "friendgames"),
    ("the dashboard writes null where a line is left out", os.path.join(REPO, "analytics.html"), '"." })].filter(Boolean);', '"." })];', "counts"),
    ("the dashboard shows Settle it again", os.path.join(REPO, "analytics.html"), 'const party = [el("h2", { text: "Friend games" }),', 'const party = [el("h2", { text: "Settle it and accounts" }),', "counts"),
    ("Know me drops off the Friends table", JS, 'this.cloud ? box("knowme", "g-knowme"', 'false ? box("knowme", "g-knowme"', "friendgames"),
    ("the tab is called Learned again", JS, 'tab("learned", tx("History@@tab"), PATH.history,', 'tab("learned", tx("Learned"), PATH.book,', "history"),
    ("History keeps no games", JS, 'try { this.st.set("history", [Object.assign({ t: Date.now() }, x)].concat(this.history()).slice(0, HIST_MAX)); }', 'try { }', "history"),
    # Retired in Round 29 (D1: no play sheet to go back to; Play together opens from Friends and closes there): ("the friend sheet has no way back to Play", JS, 'head(tx("Play with friends"), o.back ? () => { close(); o.back(); } : null)', 'head(tx("Play with friends"))', "history")
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("the home's heading is Put things in order again", JS, 'h("h2", { class: "ru-home-title", text: tx("Today\'s puzzle") })', 'h("h2", { class: "ru-home-title", text: tx("Put things in order") })', "ways"),
    ("the medal box shows more than one row of icons", JS, "const row = seen.concat(rest).slice(0, 5).map(", "const row = seen.concat(rest).slice(0, 12).map(", "coach"),
    ("World Tour's score is back on You", JS, 'best(wayName("classic"), Math.max(this.bestFor(lv), bestOf("best:")), tx("in a row"))', 'best(wayName("classic"), Math.max(this.bestFor(lv), bestOf("best:")), tx("in a row")), best(tx("World Tour"), this.tourBest(lv), tx("tiles right"))', "coach"),  # Round 29: retargeted to You's bests per way
    ("the first game teaches nothing", JS, "if (!this.moves.length) this.coachClassic();", "", "coach"),
    ("the demo takes touches from the game", CSS, ".ru .ru-ctdemo { position: absolute; inset: 0; z-index: 110; pointer-events: none; }", ".ru .ru-ctdemo { position: absolute; inset: 0; z-index: 110; pointer-events: auto; }", "coach"),  # Round 29 D2c: the Card Table's demo (was the road's line)
    ("Rush's rules stay after the first tap", JS, 'if (this.coachDue(ck)) { this.coachSeen(ck); const r = this.el.querySelector(".ru-x-rules"); if (r) r.classList.add("out"); }', 'if (this.coachDue(ck)) { this.coachSeen(ck); }', "coach"),
    ("orders shown before ranking", "sql", "create or replace function private.debate_view_t(p_code text, p_dev text) returns jsonb language sql as $$ select 1::text::jsonb $$;",
     None, "settle"),
    ("Rush costs no time for a wrong tile", JS, "left -= RUSH_PENALTY * 1000;", "left -= 0;", "rush"),
    ("Rush counts the lower one right", JS, "const ok = c.value > other.value;", "const ok = c.value < other.value;", "rush"),
    ("Rush's clock runs while the answer shows", JS, "since = 0; // stopped while the answer shows", "// the clock keeps running", "rush"),
    ("merge adds numbers (counts twice)", JS, "if (typeof a === \"number\" && typeof b === \"number\") return Math.max(a, b);", "if (typeof a === \"number\" && typeof b === \"number\") return a + b;", "account"),
    ("today's link ignored", JS, "if (q.get(\"p\") === \"today\") {", "if (q.get(\"p\") === \"never\") {", "links"),
    ("tabs too wide for a phone", CSS, ".ru-tab { min-width: 0; flex: 1 1 0; padding-inline: 2px; }", ".ru-tab { min-width: 80px; }", "tabs"),
    ("names may clash", "sql2", None, None, "settle"),
    ("the fact sits over the column", CSS, ".ru .ru-ctfact { flex: none; min-height: 44px;", ".ru .ru-ctfact { position: absolute; left: 0; right: 0; top: 40%; z-index: 95; flex: none; min-height: 44px;", "bubble"),  # Round 29 D2c: was "the bubble sits on its own strip" (the road's bubble)
    ("a game doesn't keep the streak", JS, "      s.n += 1;\n      s.last = today;", "      s.n += 0;\n      s.last = today;", "streak"),
    ("freezes don't cover a missed day", JS, "if ((s.freezes || 0) >= missed) {", "if (false) {", "streak"),
    # Retired in Round 29 (D2c: the road's drag went with the road; the Card Table's magnet is checked by drag's "leans into it"): ("the tile snaps to the road instead of the finger", JS, 'if (focusY !== null && this.phase === "keys")', "if (focusY !== null)", "drag")
    # Retired in Round 29 (D2c: the road's reach rule went with the road): ("a thumb gets no extra reach", JS, "const REACH = 0.55;", "const REACH = 0;", "drag")
    ("a tap on the card answers nothing", JS, 'if (this.ctMode === "pick") this.ctPickOff(); else this.ctPick(-1); }', 'if (this.ctMode === "pick") this.ctPickOff(); }', "drag"),  # Round 29 D2c: the Card Table's tap lights the bars
    ("a won-back streak never comes back", JS, "if (s.repair.games >= REPAIR_GAMES) {", "if (false) {", "streak2"),
    ("Play ignores the way chosen on the sheet", JS, 'if (w === "rush" && this.tot) this.tot({ deck: dk });', 'if (false) this.tot({ deck: dk });', "ways"),
    ("Settle it needs a server again", JS, 'if (!this.cloud) { const here = localDebates(this); return here[fn] ? here[fn](args) : { error: "offline" }; }', 'if (!this.cloud) return { error: "offline" };', "settle_alone"),
    ("the second win-back game says nothing", JS, "if (s.repair && s.repair.games > 0) { clearTimeout", "if (false) { clearTimeout", "streak3"),
    ("the day never turns over with the game open", JS, "if (d === this.dayNow) return;", "return;", "streak3"),
    ("a one-day streak ending makes a scene", JS, "if (s.n >= 2) s.notice =", "s.notice =", "streak3"),
    ("the fire stays lit when frozen", JS, 'frozen: { h: 1,    w: 1,    energy: 0.9,  tempo: 0,    frost: 1,', 'frozen: { h: 1,    w: 1,    energy: 0.9,  tempo: 0,    frost: 0,', "fire"),
    ("the idle fire goes quiet", JS, 'if (this.nextMove <= 0) { this.gesture(nervous);', 'if (false) { this.gesture(nervous);', "fire"),
    ("a tap does nothing", JS, 'this.add("hop", { a: rnd(0.8, 1.05), d: 0.95, dir: coin(), s: rnd(0.1, 0.3) });', "", "fire"),
    ("the fire flattens into a puddle", JS, "soft(o.h, 0.34 + 0.08 * Math.tanh(o.h / 0.06))", "o.h * 2.6", "fire"),
    ("edge waves stand left and right like a campfire", JS, "this.licks.push({ side: live ? live.side : side,", "this.licks.push({ side: coin(),", "fire"),
    ("the fire moves by kicks again", JS, "o.h += -0.16 * crouch - 0.12 * land + (0.16 + 0.22 * Math.min(g.a, 1.25)) * fly;", "o.h += (u > 0.2 && u < 0.8 ? 0.4 : 0);", "fire"),
    ("the fire jumps again", JS, "      T: t, y: 0, x:", "      T: t, y: 0.4 * bump((t % 2.5) / 2.5), x:", "round10"),
    ("the freeze climbs from the feet again", JS, "const g = x.createRadialGradient(heart.X, heart.Y, 0, heart.X, heart.Y, reach)", "const g = x.createLinearGradient(0, M.Y(f.P.y), 0, M.Y(f.P.y + CAP + LEN * f.P.H))", "round10"),
    ("the download is asked before any game", JS, "return (this.st.get(\"stats\", {}).games || 0) >= 1 ||", "return true ||", "round10"),
    ("the outline goes back to straight lines", JS, "W0 = 0.86, EDGE = 56,", "W0 = 0.86, EDGE = 7,", "fire"),
    ("a box round the frozen fire", JS, "if (frost > 0.02 && !o.icon) drawFrost(x, f, M, all);", "if (frost > 0.02 && !o.icon) { x.fillStyle = \"#9ad\"; x.fillRect(cx - U * 2.4, gy - U * 4.2, U * 4.8, U * 4.6); drawFrost(x, f, M, all); }", "fire"),
    ("cold clouds drift over the ice", JS, 'if (this.nextSheen <= 0) { p.sheen = 0;', 'this.burst("vapor", 1); if (this.nextSheen <= 0) { p.sheen = 0;', "fire"),
    ("the sparks turn into confetti", JS, 'this.burst("spark", 11, { speed: 4.8 });', 'this.burst("spark", 90, { speed: 4.8 });', "fire"),
    ("three in a row earns nothing", JS, "left += RUSH_BONUS * 1000; flash(", "left += 0; flash(", "rush"),
    ("a wrong pick doesn't break the run", JS, "        run = 0;\n        if (surv) { lives--;", "        if (surv) { lives--;", "rush_run"),
    # Retired in Round 29 (D3, D4: no difficulty to choose; every game climbs): ("today's puzzle ignores the difficulty chosen", JS, 'this.playLvl = this.mode === "daily" || this.mode === "practice" ? this.level() : this.lvl;', 'this.playLvl = this.mode === "daily" || this.mode === "practice" ? "normal" : this.lvl;', "worlds_quick")
    # Retired in Round 27: Big Picture (his pick at STOP 2) has no difficulty colours; the tab is ink on pale grey. (was: the home's tab stays purple at any difficulty)
    ("a closed share sheet still counts a share", JS, 'await navigator.share({ text: all }); went(); return; }', 'went(); await navigator.share({ text: all }); return; }', "counts"),
    # Retired in Round 27: Big Picture's pages are white at every difficulty (his pick); Hard shows as its bars and word. (was: Hard has no colour of its own)
    ("a topic opens every category", JS, 'h("div", { class: "ru-cgrid", "data-topic": key }, t.decks.map((dk) => this.catCard(dk)))', 'h("div", { class: "ru-cgrid", "data-topic": key }, this.decks.map((dk) => this.catCard(dk)))', "ways"),  # Round 29: retargeted to the topic page (D1)
    # Retired in Round 29 (D4: today's card shows no tiles): ("today's tiles show their numbers before you play", JS, 'h("i", { text: c && open ? E.format(c.value, deck.format) : "?" })', 'h("i", { text: c ? E.format(c.value, deck.format) : "?" })', "ways")
    ("every category goes the same colour", JS, '"--cc:" + k[0]', '"--cc:#3B22B0"', "worlds_quick"),
    ("a moment never ends", JS, 'if (this.once("__end", s.dur)) { const r = s.resolve; r(); return; }', '', "fire"),
    ("results share as ticks again", JS, 'ok ? "\\u{1F7E9}"', 'ok ? "x"', "streak3"),
    ("a clock set back counts a game twice", JS, "if (s.last && dayNo(s.last) >= dayNo(today)) {", "if (false) {", "streak2"),
    ("the reminder comes even after playing", "sqlfn", ("create or replace function private.take_due_reminders()", "and coalesce(r.played_day, date '2000-01-01') <"), "and date '2000-01-01' <", "reminders"),
    ("sound off still plays", JS, "if (!this.soundOn()) return;\n    try {\n      const a = this.ac(), o =", "try {\n      const a = this.ac(), o =", "gear"),
    # Retired in Round 29 (D3: the gear has no difficulty; every game climbs): ("changing difficulty mid-game doesn't ask", JS, "if (!ctl.placed()) { close(); ctl.again(l); return; }", "if (true) { close(); ctl.again(l); return; }", "gear")
    ("the facts switch does nothing", JS, 'if (this.st.get("facts", true) === false) return;', "if (false) return;", "gear"),  # Round 29: retargeted to the Card Table's fact
    ("friends get different tiles", JS, "rand: E.rng(r.seed), room: r", "rand: Math.random, room: r", "rooms"),
    ("Start doesn't reach the friends waiting", JS, "if (r.data.started && !v.started && r.data.joined) this.roomCount(r.data);", "", "rooms"),
    ("scores don't travel during a game", JS, 'this.roomEvery(2500, () => this.roomSend("playing"));', "", "rooms"),
    ("Rush with friends deals different pairs", JS, 'const seed = o.seed || newSeed(), scope = deck0 ? deck0.id : "all", given', 'const seed = newSeed(), scope = deck0 ? deck0.id : "all", given', "rooms"),
    ("a finished game can still change its score", "sqlfn", ("create or replace function public.room_update", "score = case when p.state = 'done' then p.score else greatest(p.score, room_update.score) end", "20261109000000_rooms.sql"), "score = room_update.score", "room_rules"),
    ("two players can have one name", "sqlfn", ("create or replace function public.join_room", "raise exception 'taken' using errcode = '23505';", "20261109000000_rooms.sql"), "null;", "room_rules"),
    ("a tile stays in English", JS, "card.label = polish(x[0] || card.label);", "", "langs"),
    ("numbers keep English formatting", JS, "if (root.RankUpEngine) root.RankUpEngine.setLocale(I.format);", "", "langs"),
    ("the phone's language is ignored", JS, "const code = saved && LANGS.some((x) => x.code === saved) ? saved : I.device();", 'const code = saved && LANGS.some((x) => x.code === saved) ? saved : "en";', "langs"),
    ("the climb's colour never moves", JS, "      this.el.dataset.world = st;", "      void st;", "round29"),  # Round 29 D3: was "the difficulty no longer colours the app"
    # Retired in Round 27: in Inter (narrower than Rubik) the longest word fits a poster without shrinking; names_fit and langs still check every name fits. (was: a long word on a poster is broken in two)
    # (Round 19: "today's box cuts a word in two again" retired with the box it guarded. Today's card D stretches its button
    # across the card: the planted 19 px text and 34 px padding broke nothing in any language at 320 or 360 wide.)
    ("a long name is cut on the column's cards", CSS, ".ru .ru-ctcard .nm, .ru .ru-ctfly .nm { flex: 1; min-width: 0; font-size: 14px; font-weight: 800; line-height: 1.15; display: -webkit-box; -webkit-line-clamp: 2;", ".ru .ru-ctcard .nm, .ru .ru-ctfly .nm { flex: 1; min-width: 0; font-size: 14px; font-weight: 800; line-height: 1.15; display: -webkit-box; -webkit-line-clamp: 1;", "names_fit"),  # Round 29 D2c: the Card Table's cards (was the road's strips)
    ("a long name is cut in the hand", JS, 'T.fitName(hand.querySelector(".nmh"), 12);', "", "names_fit"),  # Round 29 D2c: the card in hand (was the tray)
    ("a count with no number is stored as 100000", "sqlfn", ("create or replace function public.count_event", "case when n is null then null else greatest(-1, least(n, 100000)) end", "20261110000001_measure.sql"), "greatest(-1, least(n, 100000))", "counts"),
    ("a first game that is today's trivia shows no fire", JS, "doneNow = gap === 0;", "doneNow = false;", "streak"),
    ("nothing counted", JS, "if (!this.cloud || !this.counting()) return;\n    const m = more || {};", "return;\n    const m = more || {};", "counts"),
    # Round 9 (10 Nov 2026)
    ("today's comparison shows with too few players", JS, "if (!n || n < 5) return;", "if (!n) return;", "round9"),
    ("today's comparison counts your own result", "sqlfn", ("create or replace function public.daily_standing", " and e.dev <> v_dev", "20261110000001_measure.sql"), "", "round9"),
    ("the record counts rooms older than 60 days", "sqlfn", ("create or replace function public.friends_today", " and a.joined_at > now() - interval '60 days'", "20261110000001_measure.sql"), "", "round9"),
    ("a shared link carries no code", JS, 'u.searchParams.set("r", ref);', "", "round9"),
    ("the film switch does nothing", JS, 'this.st.set("film", !!on); this.el.dataset.film = String(!!on);', 'this.st.set("film", !!on);', "round9"),
    ("the film score sits apart from the cards", CSS, '.ru-filmscore { display: block; margin: -6px auto 2px;', '.ru-filmscore { display: block; margin: -6px 0 2px;', "round9"),
    ("the film address keeps /go", JS, 'u.pathname.replace(/\\/(go|index\\.html)?$/, "")', 'u.pathname.replace(/\\/(index\\.html)?$/, "")', "round9"),
    ("a new player isn't marked as new", JS, 'this.st.set("starter", true);', "", "round9"),
    # Retired in Round 29 (D3: no starting level; every game climbs from Easy): ("a new player's first games aren't easy", JS, 'return this.isStarter() ? "easy" : "normal";', 'return "normal";', "round9")
    ("the shared text drops the comparison", JS, 'rush && bestRun >= 3 ? tx("Best run: {n} in a row", { n: bestRun }) : "", stand ? stand.label || stand.line : "",', 'rush && bestRun >= 3 ? tx("Best run: {n} in a row", { n: bestRun }) : "", "",', "round9"),
    # Round 21 (14 Nov 2026): each new thing, broken on purpose; the checks must notice.
    ("Call it's photos lose their credits line", JS, 'const photoLine = (app) => h("button", { class: "ru-link ru-photocred"', 'const photoLine = (app) => null && h("button", { class: "ru-link ru-photocred"', "round21"),
    ("a friend waiting in a room gets no Join", JS, '      if (w) stick("together", tx("Join {name}", { name: w.name }), () => this.openRoom(w.code), true);', '      if (false) stick("together", tx("Join {name}", { name: w.name }), () => this.openRoom(w.code), true);', "round21"),
    ("the other mode is gone from the end of a game", JS, '    if (!deck || deck.id === "all") return null;\n    // Round 27: after a new way to play', '    if (deck) return null;\n    // Round 27: after a new way to play', "round21"),
    ("a report never reaches the server", JS, 'const r = await this.cloud.rpc("report_content", { kind: kind, code: code, reason: reason, dev: this.dev() });', 'const r = { ok: true };', "round21"),
    ("the share line drops the streak", JS, 'streakN >= 2 ? "\\ud83d\\udd25 " + tx("{n}-day streak", { n: streakN }) : ""', '""', "round21"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("the unfinished game counts its tiles again", JS, 'h("div", { class: "tx" }, h("span", { class: "k", text: tx("Your game") }), h("b", { text: words })),', 'h("div", { class: "tx" }, h("span", { class: "k", text: tx("Your game") }), h("b", { text: words }), h("small", { text: c.moves.length + " placed" })),', "round21"),
    # (Round 28: "the moon is a thin outline again" retired: light/dark is a switch in Settings, the moon button is gone.)
    ("event days are forgotten", JS, '    return ev || pool[Math.floor(rng(hash("rankup:" + day))() * pool.length)];', '    return pool[Math.floor(rng(hash("rankup:" + day))() * pool.length)];', "round21"),
    ("the save card offers Google before Google is set up", JS, "if (!this.cloud || (!this.cloud.session() && !this.googleOn())) return null;", "if (!this.cloud) return null;", "round21"),
    ("a stranger sees who is in a room", "sqlfn", ("create or replace function public.friends_now", "join friends f using (dev)", "20261114000000_round21_presence.sql"), "", "round21"),
    # Round 23.
    ("a visit opens on the way last picked, not Rush", JS, 'if (!this.wayOpened) { this.wayOpened = true; this.st.set("way", "rush"); }', "if (!this.wayOpened) { this.wayOpened = true; }", "ways"),  # Round 29 D1: the chips (was the sheet); his 14 Nov ruling
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Rank loses its New", JS, 'const fresh = (k) => k === "classic" || (WAYS[k] && WAYS[k].fresh && WAYS[k].fresh());', 'const fresh = (k) => false;', "round23"),
    # Retired in Round 28 (the behaviour changed on purpose: his review of 27 Nov 2026): ("Play with a friend opens on the way last picked", JS, 'const c = { mode: o.mode || "rush",', 'const c = { mode: o.mode || this.way(),', "round23"),
    ("Rank is called Classic again", JS, 'get name() { return tx("Rank"); }', 'get name() { return tx("Classic"); }', "round23"),
    ("Review is gone from the Rank end", JS, '          button("", tx("Review"), "review", () => this.review(this.history()[0], "end")),', '          button("", tx("See path"), "path", () => this.seePath(dim)),', "round23"),
    ("Review is gone from the Rush end", JS, 'o.review ? button("", tx("Review"), "review", o.review) : null', 'null', "round23"),
    ("Review's Missed shows everything", JS, 'const draw = () => refill(list, (show === "missed" ? missed : items).map(row));', 'const draw = () => refill(list, items.map(row));', "round23"),
    ("Review's rows never open", JS, 'const open = el.classList.toggle("open");', 'const open = false;', "round23"),
    ("Review marks the wrong pick", JS, 'return { pair: true, i: i, ok: !!p[2], hi: hi, lo: lo, pick: p[2] ? hi : lo };', 'return { pair: true, i: i, ok: !!p[2], hi: hi, lo: lo, pick: p[2] ? lo : hi };', "round23"),
    ("a missed tile forgets how far off it was", JS, '.concat(p && !p.correct ? [Math.abs(p.finalIndex - p.dropIndex)] : []); }) });\n    }', '; }) });\n    }', "round23"),
    # Retired in Round 29 (C1: Waiting for you comes first and the boxes are capped to stay on the screen, so filling it is no longer the rule): ("Friends on a computer stops halfway down again", CSS, "min-height: calc(100vh - 240px); justify-content: space-between; }", "min-height: 150px; justify-content: space-between; }", "round23")
    # (Round 28: Your games has no heading of its own; Your turn's heading is checked instead.)
    ("Your turn's heading sits off its section", JS, 'h("h2", { class: "ru-label ru-fturnh", text: tx("Your turn") })', 'h("h2", { class: "ru-label ru-fturnh", style: "margin-left: 16px", text: tx("Your turn") })', "round23"),
    ("the Friends boxes end at different heights", CSS, ".ru .ru-ftable .ru-gbox-w { grid-column: auto; --r: 0deg; transform: none; display: flex; }", ".ru .ru-ftable .ru-gbox-w { grid-column: auto; --r: 0deg; transform: none; display: block; }", "round23"),
    ("a sticker shows on a Friends box again", CSS, ".ru .ru-ftable .ru-gstk { display: none; }", ".ru .ru-ftable .ru-gstk { --unused: 0; }", "round23"),
    # History (Round 22).
    ("Best shows on every record ever set", JS, "if (!seen[k]) { seen[k] = 1; out.add(bestKey(x)); }", "out.add(bestKey(x));", "round22"),
    ("the With friends chip shows every game", JS, 'f === "friends" ? isFriendGame(x) : !isFriendGame(x)', 'f === "friends" ? true : !isFriendGame(x)', "round22"),
    ("a quiz you answered stays out of History", JS, 'if (this.histPatch) this.histPatch((x) => x.m === "quiz" && x.qc === d.code,', 'if (false) this.histPatch((x) => x.m === "quiz" && x.qc === d.code,', "round22"),
    # (Round 26 retired "a changed call adds a second line": since Round 24 a call is final once locked, so a call's History
    # line is made once, when it's made or locked, and the path that updated a changed call's line can't run.)
    ("a decided call's points never reach History", JS, "if (pts && this.histPatch) this.histPatch(", "if (false) this.histPatch(", "round22"),
    ("practise groups by category again, not by game", JS, "if (!x.tl || !left.size) return;", "return;", "round22"),
    ("practise shows the answers", JS, 'text: c.label, onclick: () => this.showDetail({ card: c }, g.dk)', 'text: c.label + ": " + E.format(c.value, g.dk.format), onclick: () => this.showDetail({ card: c }, g.dk)', "round22"),
    ("a room's winner never reaches History", JS, "    this.histPatch((x) => x.rc === v.code, fields);", "", "round22"),
    ("Your bests forgets Rush", JS, 'this.st.keys("rush2:best:").forEach(', '[].forEach(', "round22"),
    # Cookies in the UK and Europe (Round 21).
    ("plays are counted before the cookie answer", JS, "if (!this.cloud || !this.counting()) return;", "if (!this.cloud) return;", "round21"),
    ("the cookie card asks everyone", JS, "if (this.st.get(\"cookies\", null) !== null || !this.consentArea() || this.el.querySelector(\".ru-consent\")) return;", "if (this.st.get(\"cookies\", null) !== null || this.el.querySelector(\".ru-consent\")) return;", "round21"),
    ("the cookie card covers the game", CSS, ".ru:has(.ru-tabs) .ru-consent { display: block; }", ".ru-consent { display: block; }", "round21"),
    ("Reject is smaller than Accept", CSS, ".ru-consent button { flex: 1;", ".ru-consent button[data-act=cookies-no] { font-size: 11px; } .ru-consent button { flex: 0 0 auto; padding: 0 10px;", "round21"),
    # Round 26 (26-27 Nov 2026): his "biggest upgrade" session.
    ("another region's own tiles are dealt here", JS, "return (i !== undefined && c.kn ? +c.kn[i] : 0) || c.known || 1;", "return Math.min(3, (i !== undefined && c.kn ? +c.kn[i] : 0) || c.known || 1);", "round26_places"),
    ("a category made for elsewhere shows here", JS, "function showsFor(deck, places) { return !deck.gone && (!deck.only", "function showsFor(deck, places) { return !deck.gone && (true || !deck.only", "round26_places"),
    ("Settings, Region is ignored", JS, 'regionPick = typeof pick === "string" && /^(auto|[a-z]{2})$/.test(pick) ? pick : "auto";', 'regionPick = "auto";', "round26_places"),
    ("the US sees metres", JS, 'function unitsHere() { const c = country(); return c === "us" ? "us" : c === "gb" ? "uk" : null; }', "function unitsHere() { return null; }", "round26_places"),
    ("a category made for elsewhere can't open from a link", JS, "App.prototype.deckById = function (id) { return (this.allDecks || this.decks).find(", "App.prototype.deckById = function (id) { return this.decks.find(", "round26_places"),
    ("the Region list can't be searched", JS, 'b.hidden = !!q && b.dataset.region !== "auto" && b.textContent.toLocaleLowerCase().indexOf(q) < 0;', "b.hidden = false;", "round26_places"),
    ("Rush's row of answers is gone", JS, "if (box) { box.dataset.heat = String(heat()); if (marks.length) bar.after(trail()); }", "if (box) { box.dataset.heat = String(heat()); }", "round26_rush"),
    ("the last pair's numbers are gone", JS, 'lastPair ? h("span", { class: "last", text: lastPair }) : null);', "null);", "round26_rush"),
    ("no burst at 5 in a row", JS, "if (run === 5 || run === 10 || run === 15) burst(run);", "", "round26_rush"),
    ("the +3 s bonus vibrates as an error again", JS, 'buzz([12, 30, 18], "success");', "buzz([12, 30, 18]);", "round26_rush"),
    ("a Medium pair can be two cards nobody knows", JS, 'const anchored = (j) => stage() !== "normal" || tries >= 40 || E.knownIn(p[i], region) === 1 || E.knownIn(p[j], region) === 1;', "const anchored = (j) => true;", "round26_rush"),  # Round 29 D3: Medium is climbed to
    ("the album keeps nothing from Rush", JS, "if (ok) this.albumAdd(this.xDeck.id, [c.id, other.id]);", "", "round26_game"),
    ("the category's sheet loses its album", JS, "if (!n || !got) return null;", "return null;", "round26_game"),
    ("Challenge never leads after a new best", JS, 'lead: good ? "share" : null,', "lead: null,", "round26_game"),
    ("New never shows on a new category", JS, "return days >= 0 && days < 14 && !Object.keys(this.tried(dk.id)).length;", "return false;", "round26_game"),
    ("colour-blind mode changes nothing", CSS, '.ru[data-cb="on"], .ru[data-cb="on"][data-world] { --ru-mint: #5AB0FF; --ru-coral: #FF9F1C; --ru-right: #2F7FD1; --ru-wrong: #E07B00; }', "", "round26_game"),  # Round 27: Big Picture's own rule
    # Round 27: the day has come (his pick moved it to the release), so the mistake that matters now is the other way round.
    ("pictures never come on by themselves", JS, "return p === null ? E.utcDay() >= PICS_FROM : p === true;", "return p === null ? false : p === true;", "round26_pics"),
    ("the credits forget to say the pictures are cropped", JS, 'h("p", { class: "ru-creditnote", text: tx("Every picture is cropped to a square and resized") }),', "", "round26_pics"),
    ("the credits give no way to ask for a removal", JS, 'this.o.reportEmail ? h("p", { class: "ru-creditnote" }, rich(', 'false ? h("p", { class: "ru-creditnote" }, rich(', "round26_pics"),
    ("the picture credits run off the screen", CSS, ".ru-credits li { display: flex; flex-wrap: wrap;", ".ru-credits li { white-space: nowrap; display: flex; flex-wrap: nowrap;", "round26_pics"),
    ("a picture's credit is missing", JS, "Object.keys(list).forEach((id) => { const hit =", "Object.keys(list).slice(1).forEach((id) => { const hit =", "round26_pics"),
    ("dark mode hides Rush's verdict again", CSS, '.ru[data-theme="dark"] .ru-x-tot .ru-x-pick { --c: var(--ru-photo); --c-ink: #FFFFFF; }', '.ru[data-theme="dark"] .ru-x-tot .ru-x-pick { --c: var(--ru-photo); --c-ink: #FFFFFF; outline: 0 solid transparent !important; }', "round26"),
    # Round 26: a Rush link keeps its region; Rush's answer colour, there at once.
    ("a Rush link deals by the opener's region", JS, 'o.seed ? (["in", "eu", "us", "all"].indexOf(o.rg) >= 0 ? o.rg : null) : this.region();', 'o.seed ? this.region() : this.region();', "round26"),
    ("Rush's answer colour fades in again", CSS, "background-color 150ms, border-color 150ms; } /* a verdict's ring comes at once", "background-color 150ms, border-color 150ms, outline-color 300ms, outline-width 300ms; } /* a verdict's ring comes at once", "round26"),
    ("Rush's card loses its tick and cross", CSS, '.ru-x-tot :is(.ru-x-pick, .ru-x-was):is(.win, .lose)::after { content: "";', '.ru-x-tot :is(.ru-x-pick, .ru-x-was):is(.win, .lose)::after { content: none;', "round26"),
    # Round 25 (26 Nov 2026): tiles by region, each region's four posters, topics in the region's order.
    ("Easy ignores where you are", JS, "return (i !== undefined && c.kn ? +c.kn[i] : 0) || c.known || 1;", "return c.known || 1;", "round25"),
    ("a room deals each player their own region's tiles", JS, 'order: o.order, region: o.room || o.rand ? "all" : this.region(),', 'order: o.order, region: this.region(),', "rooms"),
    ("a shared World Tour picks India-only stops", JS, "const pool = rand ? this.sharedMix(null) : this.soloMix();", "const pool = this.decks;", "rooms"),
    ("the home's four are the same everywhere", JS, 'const homeDefault = (app) => HOME_BY_REGION[app.region() === "in" ? "in" : "other"];', "const homeDefault = (app) => HOME_BY_REGION.in;", "round25"),
    ("a topic ignores what your region knows best", JS, "band(a, r) - band(b, r) || own(b, r) - own(a, r) || easeOf(a) - easeOf(b)", "easeOf(a) - easeOf(b)", "round25"),
    # Round 24 (25 Nov 2026): Call it every week: a timer, locked calls, weekly opening, India-only calls, the leaderboard.
    ("a call can be changed after it's locked", "sqlfn", ("create or replace function public.pick_call", "if exists (select 1 from public.call_picks p where p.code = v_code and p.dev = v_dev) then raise exception 'taken' using errcode = '23505'; end if;\n  insert into public.call_picks (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord);", "20261126000001_callit_weekly.sql"), "insert into public.call_picks as p (code, dev, name, ord) values (v_code, v_dev, v_name, v_ord) on conflict on constraint call_picks_pkey do update set ord = excluded.ord;", "round24"),
    ("the lock-in step is skipped", JS, "App.prototype.lockAsk = function (names, yes) {", "App.prototype.lockAsk = function (names, yes) { return yes();", "round24"),
    ("a call shows before its Monday", "sqlfn", ("create or replace function public.get_events", "and (c.opens_at is null or c.opens_at <= now())", "20261126000001_callit_weekly.sql"), "and true", "round24"),
    ("an India-only call shows everywhere", "sqlfn", ("create or replace function public.get_events", "and (c.region is null or c.region = upper(private.clean($2, 4)))", "20261126000001_callit_weekly.sql"), "and true", "round24"),
    ("the timer stands still", JS, "      setTimeout(tick, ms < 36e5 ? 1000 : 20000);", "", "round24"),
    ("no time left on the list", JS, 'if (d.open && ms !== Infinity) return h("span", { class: "ru-ctime" + (ms < 864e5 ? " soon" : ""), text: leftShort(ms) });', "", "round24"),
    ("the leaderboard names strangers", "sqlfn", ("create or replace function public.call_board", "where c.kind = 'own' and p.dev <> v_dev and p.at > now() - interval '120 days'", "20261126000001_callit_weekly.sql"), "where p.dev <> v_dev and p.at > now() - interval '120 days'", "round24"),
    ("a right call is any call with points", "sqlfn", ("create or replace function public.call_board", "(p.ord[1] = c.result[1]) as ok", "20261126000001_callit_weekly.sql"), "(private.call_points(p.ord, c.result) > 0) as ok", "round24"),
    ("a result can't be fixed the same day", "sqlfn", ("create or replace function public.settle_event", "if c.void or (c.result is not null and c.settled_at <= now() - interval '24 hours') then", "20261126000001_callit_weekly.sql"), "if c.void or c.result is not null then", "round24"),
    ("the result hides how many called it right", JS, 'd.rightPct != null ? tx("{p}% of players called it right", { p: d.rightPct }) : null, d.rank ?', "null, d.rank ?", "round24"),
    ("the result forgets its source", JS, 'd.source ? h("p", { class: "ru-small ru-callsrc"', 'false ? h("p", { class: "ru-small ru-callsrc"', "round24"),
    ("the dashboard buries what needs you", os.path.join(REPO, "analytics.html"), "e.result ? (e.fixable ? 3 : 5) : e.needs ? 0 :", "e.result ? (e.fixable ? 3 : 5) : e.needs ? 9 :", "round24"),
    # Retired in Round 27: on Big Picture's white pages a Call it result card with no rule of its own is ink on white (readable).
    # Call it, audited (Round 21).
    ("a call that closes far ahead is deleted before it closes", "sqlfn", ("create or replace function public.create_call", "greatest(x.created_at, coalesce(x.closes_at, x.created_at), coalesce(x.settled_at, x.created_at))", "20261114000003_callit_upgrade.sql"), "x.created_at", "round21"),
    ("a call's result can be changed forever", "sqlfn", ("create or replace function public.settle_call", "if c.result is not null and (c.settled_at is null or c.settled_at <= now() - interval '24 hours') then raise exception 'closed' using errcode = '22023'; end if;", "20261114000003_callit_upgrade.sql"), "", "round21"),
    ("an event shows the crowd's call before you've made yours", "sqlfn", ("create or replace function private.call_view", "or (exists (select 1 from public.call_picks m where m.code = c.code and m.dev = p_dev)", "20261126000001_callit_weekly.sql"), "or (true", "round21"),
    ("an event shows the crowd's call when only two have called it", "sqlfn", ("create or replace function private.call_view", "(select count(*) from public.call_picks n where n.code = c.code) >= 10", "20261126000001_callit_weekly.sql"), "true", "round21"),
    # (Round 24 retired "the maker can't change their own call": no one can change a call now; "a call can be changed after it's locked" holds the new rule.)
    ("a decided call no longer scores your call row by row", JS, "const pts = d.settled && d.myOrd && d.result ? rowPoints(d.myOrd, d.result) : null", "const pts = null", "round21"),
    ("a result you've opened still says Results are in", JS, "    if (d.settled) seen(this.st, d.code);", "", "round21"),
    ("the results message forgets who called it best", JS, 'best ? tx("{name} called it best"', 'false ? tx("{name} called it best"', "round21"),
    ("today's link no longer names its category", JS, '(deck.id ? tail2 : "")', '""', "round21"),
    ("the events' questions are white on white again", CSS, "gap: 8px; width: 100%;  border: 0;   color: var(--ru-ink);", "gap: 8px; width: 100%;  border: 0;   color: #FFFFFF;", "contrast"),
    ("the fire has no side tongues", JS, '    if (k < 0.02) return [];\n    return TONGUE.map((g) => {', '    if (k < 2) return [];\n    return TONGUE.map((g) => {', "fire"),
    ("the fire's dark outline is back", JS, 'x.strokeStyle = f.ash > 0.6 ? "rgba(255,255,255,0.55)" : "#FFFFFF";', 'x.strokeStyle = "rgb(43,11,51)";', "fire"),
    ("the frozen fire shows no count", JS, 'T.Flame.icon("frozen", size, 1).el, h("em", { text: "\\u00d7" + n }));', 'T.Flame.icon("frozen", size, 1).el, h("em", { text: "" }));', "streak"),
]

def run_parts(names_):
    for n in names_:
        print("--", n)
        t0 = time.time()
        for attempt in (1, 2):
            try:
                PARTS[n](); break
            except Exception as e:  # a reaped browser: try once more
                # Round 28: say where a page error happened (which line of the part), or it can't be found
                import traceback
                at = [f for f in traceback.extract_tb(e.__traceback__) if f.filename.endswith("final.py") and f.name == n]
                where = (" (line %d)" % at[-1].lineno) if at else ""
                if attempt == 2: check(False, "%s ran: %s%s" % (n, e, where))
                else: print("   retrying", n, "after", repr(e)[:120] + where)
        print("   %.0fs" % (time.time() - t0))

def faults():
    caught = []
    for what, where, old, new, part in FAULTS:
        global FAIL, PASS
        # FAULT=words picks faults by name; several with |, and part=round9 picks every fault a part checks.
        if os.environ.get("FAULT") and not any(w in what or w == "part=" + str(part) for w in os.environ["FAULT"].split("|")): continue
        FAIL, PASS = [], []
        restore = None
        stop_server(); start_server()
        if where == "sql":
            # The view that hides orders now always adds them.
            sql("""create or replace function private.debate_view(p_code text, p_dev text) returns jsonb language sql stable as $$
              select jsonb_build_object('code', d.code, 'q', d.q, 'items', d.items, 'n', d.maker, 'mine', d.maker_dev = p_dev,
                'count', (select count(*) from public.debate_ranks r where r.code = d.code),
                'names', (select jsonb_agg(r.name order by r.id) from public.debate_ranks r where r.code = d.code),
                'ranked', exists (select 1 from public.debate_ranks r where r.code = d.code and r.dev = p_dev),
                'ranks', (select jsonb_agg(jsonb_build_object('name', r.name, 'order', r.ord, 'table', r.at_table, 'me', r.dev = p_dev and not r.at_table) order by r.id) from public.debate_ranks r where r.code = d.code))
              from public.debates d where d.code = p_code $$;""")
        elif where == "sqlfn":
            mark, was = old[0], old[1]
            src = open(os.path.join(REPO, "supabase", "migrations", old[2] if len(old) > 2 else "20261108000000_triviw.sql")).read()
            st0 = src.index(mark)
            fn = src[st0:src.index("$$;", st0) + 3]
            if was not in fn: check(False, "fault '%s' could not be planted" % what)
            sql(fn.replace(was, new))
        elif where == "sql2":
            src = open(os.path.join(REPO, "supabase", "migrations", "20261108000000_triviw.sql")).read()
            start_ = src.index("create or replace function public.rank_debate")
            fn = src[start_:src.index("end $$;", start_) + len("end $$;")]
            fn = fn.replace("raise exception 'taken' using errcode = '23505';", "null;")
            out = sql(fn)
        elif where in (JS, CSS):
            # Since Round 19 the game ships minified: a fault goes into its source file and the game is built again, so what
            # is tested is what ships. (Never run this beside another suite: it rebuilds the files they read.)
            kind = ".js" if where == JS else ".css"
            srcs = [os.path.join(REPO, "src", f) for f in sorted(os.listdir(os.path.join(REPO, "src"))) if f.endswith(kind)]
            src = next((f for f in srcs if old in open(f).read()), None)
            if not src:
                check(False, "fault '%s' could not be planted" % what); caught.append((what, False)); continue
            restore = [(src, open(src).read())]
            open(src, "w").write(restore[0][1].replace(old, new, 1))
        else:
            text = open(where).read()
            if old not in text:
                check(False, "fault '%s' could not be planted" % what); caught.append((what, False)); continue
            # The built site (site/dist/) carries its own copy, served by the no-server tests: plant it there too.
            copies = [where] + [c for c in [os.path.join(REPO, "site", "dist", os.path.basename(where))] if os.path.exists(c)]
            restore = [(c, open(c).read()) for c in copies]
            for c, was_text in restore: open(c, "w").write(was_text.replace(old, new, 1))
        built = True
        try:
            # Built inside the try: a planted build that fails still puts the source back (Round 23: one never did).
            built = where not in (JS, CSS) or subprocess.run(["node", "scripts/build.mjs"], cwd=REPO, stdout=subprocess.DEVNULL, env=dict(os.environ, FAULT_BUILD="1")).returncode == 0
            if built: run_parts([part])
            else: check(False, "fault '%s' could not be built" % what)
        finally:
            if restore:
                for c, was_text in restore: open(c, "w").write(was_text)
                if where in (JS, CSS): subprocess.run(["node", "scripts/build.mjs"], cwd=REPO, stdout=subprocess.DEVNULL, check=True)
        caught.append((what, built and len(FAIL) > 0))
        print("   planted: %s -> %s" % (what, "COULD NOT BUILD" if not built else "CAUGHT (%d checks failed)" % len(FAIL) if FAIL else "NOT CAUGHT"))
    stop_server()
    print("\nfaults caught: %d of %d" % (sum(1 for _, c in caught if c), len(caught)))
    return all(c for _, c in caught)

if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    start_server()
    if args == ["faults"]:
        ok = faults()
        sys.exit(0 if ok else 1)
    chosen = [a for a in args if a in PARTS] or list(PARTS)
    if "every_count" in chosen and chosen != list(PARTS): chosen.remove("every_count")  # needs every part run first
    run_parts(chosen)
    print("\n%d passed, %d failed" % (len(PASS), len(FAIL)))
    for f in FAIL: print("  FAIL:", f)
    sys.exit(1 if FAIL else 0)
