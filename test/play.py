#!/usr/bin/env python3
"""Automatic players for Skala (first called RankUp, then Triviw), in headless Chrome over DevTools (no tab anywhere).

They play real games with real input (taps, mouse drags, finger drags, keys),
on a phone and on a desktop, and check every move against the true values in
decks/*.json:

  - the verdict (the tick or cross sticker) matches where the card was actually dropped
  - a wrong card costs exactly one heart; a right one costs none
  - after every move the Card Table's column (Round 29) reads in true order, the most at the top
  - at rest every card's name and number show; nothing scrolls sideways, even at 320 px
  - light by default even when the device asks for dark; Dark sticks once chosen
  - reduce motion still plays correctly
  - today's game deals the same cards whatever the player does
  - a drag: the column opens a slot at one space, between the right two cards, on screen
  - a long line fans open while dragging so every card is on screen and every space within reach
  - end panel, Play again, Review, Home, details card, first-game demo, rules
  - every piece of text passes contrast (4.5:1, or 3:1 for large text)

Run:  python3 test/play.py                 (all of it, about 8 minutes)
      python3 test/play.py phone_touch     (one part; any name below, or a prefix: phone, desktop)
      python3 test/play.py quick           (fewer moves)
Screenshots go to test/out/.

Each part opens its own short-lived browser. Another session's screenshot
harness (Witness's ui-harness/reap) kills every headless Chrome older than a
minute or so; when that happens a part is retried once and the run says so.
"""
import atexit, json, os, random, re, socket, subprocess, sys, time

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
_cdp.TIMEZONE = "Asia/Kolkata"  # a phone in India (Bollywood pack, crore), whatever this machine's own time zone
from websocket import WebSocketConnectionClosedException as WSClosed  # noqa: E402

QUICK = "quick" in sys.argv
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

DECKS = {}
ADDED = {}
SHOWN = []  # Round 26: what a phone in India (the tests' time zone) is shown; categories made for other places stay hidden
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    deck = json.load(open(os.path.join(REPO, "decks", d["file"])))
    DECKS[deck["id"]] = {c["id"]: c["value"] for c in deck["cards"]}
    # Round 28: a retired category ("gone") keeps its past days but shows nowhere
    if not deck.get("gone") and (not deck.get("only") or set(deck["only"]) & {"in", "cricket"}): SHOWN.append(deck["id"])
    ADDED[deck["id"]] = deck.get("added")  # Round 26: New for two weeks from this day
GROUP = {}  # Round 29: a category card carries no group of its own; the decks say it
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    GROUP[d["id"]] = json.load(open(os.path.join(REPO, "decks", d["file"]))).get("group")
VALUE = {}
for vals in DECKS.values(): VALUE.update(vals)
FACT = {}
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    for c in json.load(open(os.path.join(REPO, "decks", d["file"])))["cards"]:
        FACT[c["id"]] = c.get("fact")
KNOWN = {}
# Round 25: Easy, Medium and Hard deal by region, from the build's tiers (kn: in · eu · us · all). This phone is in India
# (the time zone below), so a solo game deals India's tiers; today's puzzle deals the tiers known everywhere from 30 Nov
# 2026 (before then, the worldwide ratings, so past days keep their tiles).
import datetime as _dt
_built = {c["id"]: c for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"] for c in d["cards"]}
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    for c in json.load(open(os.path.join(REPO, "decks", d["file"])))["cards"]:
        kn = _built.get(c["id"], {}).get("kn")
        KNOWN[c["id"]] = int(kn[0]) if kn else c["known"]
_daily_all = _dt.date.today().isoformat() >= "2026-11-30"
DAILY_KNOWN = {i: (int(c["kn"][3]) if _daily_all and c.get("kn") else c.get("known", 1)) for i, c in _built.items()}

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

PORT = free_port()
SERVER = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "--directory", REPO],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
atexit.register(SERVER.kill)
BASE = f"http://127.0.0.1:{PORT}/index.html"
time.sleep(0.6)

FAIL, PASS = [], []
def check(ok, what):
    (PASS if ok else FAIL).append(what)
    if not ok: print("  FAIL:", what)
    return ok

# ---- page helpers ---------------------------------------------------------

# Round 29 D2c: Rank is the Card Table (src/table.js). The column runs from the most at the top down to the least; the card
# in hand waits under it. A tap on that card lights a bar in every space (.ru-ctbar; data-space counts from the least, as
# the rules do); a drag opens a slot in the column (.ru-ctslot). The line is read lowest first.
STATE_JS = """
  const root = document.querySelector('.ru');
  const cards = [...root.querySelectorAll('.ru-ctcol .ru-ctcard')].map(t => ({ t, r: t.getBoundingClientRect() })).sort((a, b) => b.r.top - a.r.top);
  const hand = root.querySelector('.ru-cthandcard');
  const st = root.querySelector('.ru-ct .ru-streak b');
  return {
    state: root.dataset.state,
    line: cards.map(({ t, r }) => ({ id: t.dataset.id, bottom: -(r.top + r.height / 2), rect: [r.left, r.top, r.right, r.bottom], top: r.top })),
    hand: hand ? hand.dataset.id : null,
    hearts: root.querySelectorAll('.ru-ct .ru-heart[data-on=true]').length,
    bars: root.querySelectorAll('.ru-ctbar').length,
    stickers: window.__stk ? window.__stk.slice() : [],
    over: !!root.querySelector('.ru-panel')
  };
"""

# The verdict as the player sees it: the tick or cross sticker that lands on the card (recorded as it appears).
WATCH_JS = """if (!window.__stkObs) { window.__stk = []; window.__stkObs = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes)
  if (n.classList && n.classList.contains('ru-ctstk')) window.__stk.push(n.classList.contains('ok') ? 'ok' : 'bad'); });
  window.__stkObs.observe(document.body, { childList: true, subtree: true }); } return 1"""

def state(c): return c.eval(STATE_JS)

def wait_ready(c, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = c.eval("return document.querySelector('.ru').dataset.state")
        if st in ("ready", "over", "home", "catalog"): return st
        time.sleep(0.08)
    return c.eval("return document.querySelector('.ru').dataset.state")

def center(c, selector):
    return c.eval(f"""const e = document.querySelector({json.dumps(selector)}); if (!e) return null;
      const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2];""")

def mouse(c, kind, x, y, buttons=1):
    c.send("Input.dispatchMouseEvent", type=kind, x=x, y=y, button="left", buttons=buttons, clickCount=1, pointerType="mouse")

def click(c, x, y):
    mouse(c, "mouseMoved", x, y, 0); mouse(c, "mousePressed", x, y); mouse(c, "mouseReleased", x, y, 0)

def key(c, k):
    codes = {"ArrowUp": 38, "ArrowDown": 40, "Enter": 13, "Escape": 27}
    for t in ("rawKeyDown", "keyUp"):
        c.send("Input.dispatchKeyEvent", type=t, key=k, code=k, windowsVirtualKeyCode=codes[k])

def fresh(c, url=BASE, clear=True, hints=False):
    c.goto("about:blank", settle=0.1)
    c.goto(url, settle=0.2)
    t0 = time.time()   # localStorage belongs to the page: wait until it is the page
    while time.time() - t0 < 8 and not c.eval(f"return location.href.startsWith({json.dumps(BASE)}) && document.readyState === 'complete'"):
        time.sleep(0.05)
    if clear:
        c.eval("localStorage.clear(); return 1")
        if not hints: c.eval("localStorage.setItem('rankup:rankup:hintsSeen','true'); ['fastest','survival','groups'].forEach((w) => localStorage.setItem('rankup:rankup:coach:demo:' + w, 'true')); return 1")
        c.eval("localStorage.setItem('rankup:rankup:dlAsked', '\"later\"'); return 1")  # asked about the download already (final.py round10 tests the ask)
        c.eval("localStorage.setItem('rankup:rankup:favsAsked', 'true'); return 1")  # Round 29: the first pick of favourites is done (final.py round29 tests it)
        # Played today already, so the day's streak moment doesn't cover what these players tap.
        c.eval("""const d = new Date(), p = (n) => (n < 10 ? '0' : '') + n, t = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
          localStorage.setItem('rankup:rankup:streak', JSON.stringify({ n: 1, last: t, best: 1, freezes: 0, played: [t], frozen: [], fz2: 1 })); return 1""")
        c.goto(url, settle=0.2)
    t0 = time.time()
    while time.time() - t0 < 8 and c.eval("const r=document.querySelector('.ru'); return r && r.dataset.state") != "home":
        time.sleep(0.1)

def to_page(c, tab, want):
    """Opens a tab (play, learned, friends, you) unless its page is already showing. A page opened from the home (a
    topic, All topics) has Back instead of the tabs on a phone."""
    if ru_state(c) == want: return
    c.eval(f"const t = document.querySelector('[data-tab={tab}]'); if (t) t.click(); else document.querySelector('[data-act=back]').click(); return 1")
    if tab != "play" and ru_state(c) != want: c.eval(f"document.querySelector('[data-tab={tab}]').click(); return 1")
    t0 = time.time()
    while time.time() - t0 < 5 and ru_state(c) != want: time.sleep(0.05)

def to_home(c): to_page(c, "play", "home")

def to_catalog(c):
    """Every category: the All topics page (11 Nov 2026). Its full list shows on a search, and is in the page for the tests."""
    to_home(c)
    c.eval("document.querySelector('[data-act=topics]').click(); return 1")
    t0 = time.time()
    while time.time() - t0 < 3 and ru_state(c) != "topics": time.sleep(0.05)

# Round 29 (his picks D1, D2): no play sheet. The way is a chip (Rush with its clock, Quiz, Rank) and a card starts the
# game; every category's card is on the All topics page (shown by a search; there for the tests all along).
WAY_CHIP = {"rush": ("rush", "60"), "survival": ("rush", "inf"), "real": ("real", None), "classic": ("classic", None)}
def chip_js(way):
    w, clock = WAY_CHIP.get(way, (way, None))
    js = "const ch = document.querySelector('.ru-waychip[data-way=%s]'); if (ch && ch.getAttribute('aria-checked') !== 'true') (ch.querySelector('.main') || ch).click();" % w
    if clock: js += "const ck = document.querySelector('[data-act=clock]'); if (ck) { ck.click(); const m = document.querySelector('[data-clock=\"%s\"]'); if (m) m.click(); }" % clock
    return js

def start(c, deck, way="classic"):
    """A game from All topics: the way's chip, then the category's card (or the mix of every topic)."""
    to_catalog(c)
    c.eval(chip_js(way) + " return 1"); time.sleep(0.15)
    sel = ".ru-regions .ru-ccard[data-deck=%s] .go" % deck if deck else "[data-act=mix]"
    if not c.eval("const b = document.querySelector(%s); if (!b) return false; b.click(); return true" % json.dumps(sel)):
        raise RuntimeError("JS: no card for " + str(deck))
    wait_ready(c)
    c.eval(WATCH_JS)
    time.sleep(0.4)  # the opening cards glide into place (a line read mid-glide can come out in the wrong order)

def hand_center(c):
    return center(c, ".ru-cthandcard")

def steady_hand(c):
    # A person grabs the card once it has landed in the hand.
    t0 = time.time()
    while time.time() - t0 < 2 and c.eval("const h=document.querySelector('.ru-cthandcard'); return h ? h.getAnimations().filter(a => a.playState === 'running' && !/bob/.test(a.animationName || '')).length : 0"):
        time.sleep(0.05)

# Where the open slot is: the space it opens (cards below it), its box, the card being carried, the column.
SLOT_JS = """const s = document.querySelector('.ru-ctslot'), f = document.querySelector('.ru-ctfly'), col = document.querySelector('.ru-ctcol');
  if (!s || s.hidden) return null; const R = e => (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect());
  const cards = [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(e => ({ id: e.dataset.id, r: R(e) })).sort((a, b) => b.r[1] - a.r[1]);
  const sr = R(s);
  return { space: cards.filter(x => x.r[1] > sr[1]).length, slot: sr, fly: f ? R(f) : null, col: R(col), line: cards.map(x => x.id), rects: cards.map(x => x.r) };"""

def open_ok(c, j, how):
    """Before letting go: the slot is open at that space, card-sized, on screen, between the right two cards, and the card
    being carried is the column's width and sits between them."""
    time.sleep(0.3)  # the column finishes opening
    o = c.eval(SLOT_JS)
    where = f"{how} to space {j}"
    if not check(o is not None and o["space"] == j, f"{where}: the slot is open at that space ({o and o['space']})"): return
    s_, col, fly = o["slot"], o["col"], o["fly"]
    check(s_[3] - s_[1] >= 40 and abs((s_[2] - s_[0]) - (col[2] - col[0])) <= 12, f"{where}: the slot is card-sized {s_} {col}")
    check(s_[1] >= col[1] - 6 and s_[3] <= col[3] + 6, f"{where}: the slot is on screen, in the column {s_} {col}")
    n = len(o["line"])
    upper = o["rects"][j] if j < n else None   # line is lowest first: the card above the space is line[j]
    lower = o["rects"][j - 1] if j > 0 else None
    mid = (s_[1] + s_[3]) / 2
    if upper: check(upper[1] < mid, f"{where}: the card above is higher on screen")
    if lower: check(lower[1] > mid, f"{where}: the card below is lower on screen")
    hw = c.eval("return document.querySelector('.ru-cthandcard').getBoundingClientRect().width")
    check(fly is not None and hw - 2 <= fly[2] - fly[0] <= col[2] - col[0] + 2, f"{where}: the card carried turns into a column card, no narrower than in the hand and no wider than the column {fly} {col}")
    if fly:
        fm = (fly[1] + fly[3]) / 2
        check((not upper or fm > upper[1]) and (not lower or fm < lower[3]), f"{where}: the card carried sits between its two neighbours ({fm:.0f})")

def seek(c, j, move, x, y, stop_y, step):
    """Moves a finger or mouse a little at a time and stops when the slot is open at space j, as a person does: watching
    the column, not measuring."""
    while True:
        move(x, y)
        time.sleep(0.04)  # the cards glide into each new layout (CSS); a person's hand is no faster
        o = c.eval(SLOT_JS)
        if o and o["space"] == j:
            time.sleep(0.25)  # the cards glide (CSS) into the new layout: a space read mid-glide can be a passing one
            o = c.eval(SLOT_JS)
            if o and o["space"] == j: return y
        y -= step
        if y < stop_y: return None

def bar_tap(c, j):
    """A real tap on the card in hand (the bars light up), then on the bar of space j, scrolled into view in the column."""
    steady_hand(c)
    hx, hy = hand_center(c); click(c, hx, hy); time.sleep(0.15)
    sel = f'.ru-ctbar[data-space="{j}"]'
    if not c.eval(f"return !!document.querySelector({json.dumps(sel)})"): return False
    c.eval(f"""const b = document.querySelector({json.dumps(sel)}), col = document.querySelector('.ru-ctcol');
      const r = b.getBoundingClientRect(), cr = col.getBoundingClientRect(); col.scrollTop += (r.top + r.height / 2) - (cr.top + cr.height / 2); return 1""")
    time.sleep(0.1)
    x, y = center(c, sel)
    on = c.eval(f"const e = document.elementFromPoint({x},{y}); return !!e && !!e.closest({json.dumps(sel)})")
    check(on, f"the bar of space {j} is what's at its place on screen")
    click(c, x, y)
    return True

def do_move(c, how, j):
    if how == "tap":
        return check(bar_tap(c, j), f"a tap on the card lights the bar of space {j}")
    elif how == "drag":
        steady_hand(c)
        hx, hy = hand_center(c)
        b = c.eval("const r=document.querySelector('.ru-ctcol').getBoundingClientRect(); return [r.left+r.width/2, r.top, r.bottom]")
        mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
        # Up from the hand at a person's pace, watching the column (a swoop straight to its foot can pass the lowest space
        # while the cards are still gliding).
        for i in range(1, 5): mouse(c, "mouseMoved", hx + (b[0] - hx) * i / 4, hy - 8 * i); time.sleep(0.02)
        reached = check(seek(c, j, lambda x, y: mouse(c, "mouseMoved", x, y), b[0], hy - 32, b[1] - 40, 4) is not None, f"mouse reaches space {j}")
        if reached: open_ok(c, j, how)
        o = c.eval(SLOT_JS) or {}
        f = o.get("fly") or [hx, hy, hx, hy]
        mouse(c, "mouseReleased", (f[0] + f[2]) / 2, (f[1] + f[3]) / 2 + 0, 0)
        return reached
    elif how == "touch":
        steady_hand(c)
        hx, hy = hand_center(c)
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        reached = check(seek(c, j, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 4) is not None, f"finger reaches space {j}")
        if reached: open_ok(c, j, how)
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
        return reached
    elif how == "keys":
        # Enter lights the bars with the middle one chosen; the arrows move it (up is a higher space); Enter places it.
        steady_hand(c)
        c.eval("document.querySelector('.ru-cthandcard').focus(); return 1")
        key(c, "Enter"); time.sleep(0.05)
        now = c.eval("const b = document.querySelector('.ru-ctbar.on'); return b ? +b.dataset.space : null")
        if now is not None:
            for _ in range(abs(j - now)): key(c, "ArrowUp" if j > now else "ArrowDown")
        time.sleep(0.05)
        ok = check(c.eval("const b = document.querySelector('.ru-ctbar.on'); return b ? b.dataset.space : null") == str(j), f"keys choose space {j}")
        key(c, "Enter")
        return ok

def bands_hidden(line):
    """At rest every card's band (its name and number, 52 px) shows: the next card up starts below it."""
    tops = sorted(t["top"] for t in line)
    return [i for i in range(1, len(tops)) if tops[i] - tops[i - 1] < 52 - 1]

def play(c, deck, how, moves, label, rng, right_share=0.55):
    """Plays `moves` placements (new games as needed), checking each one."""
    n = 0
    start(c, deck)
    while n < moves:
        st = state(c)
        if st["over"] or not st["hand"]:
            c.eval("const a=document.querySelector('[data-act=again]'); if (a) a.click(); return 1")
            wait_ready(c); continue
        vals = [VALUE[t["id"]] for t in st["line"]]
        hv = VALUE[st["hand"]]
        truth = sum(1 for v in vals if v < hv)
        j = truth if rng.random() < right_share else rng.choice([k for k in range(len(vals) + 1) if k != truth])
        made = do_move(c, how, j)
        wait_moved(c, st["hand"])
        time.sleep(0.45)  # a wrong card travels to its true place (360 ms) before we measure
        after = state(c)
        n += 1
        if not made: continue  # the space aimed for couldn't be reached (already a failure): this move's verdict says nothing
        where = f"{label} {deck} move {n} ({how}, aimed {j}, true {truth})"
        ids = [t["id"] for t in after["line"]]
        if not check(st["hand"] in ids, where + ": card landed in the column"):
            continue
        check(ids.index(st["hand"]) == truth, where + ": card ends in its true place")
        said = after["stickers"][len(st["stickers"]):]
        check(said[:1] == (["ok"] if j == truth else ["bad"]), where + f": the sticker matches the drop {said}")
        check(after["hearts"] == st["hearts"] - (1 if j != truth else 0), where + ": hearts")
        av = [VALUE[i] for i in ids]
        check(all(av[i - 1] <= av[i] for i in range(1, len(av))), where + ": column in true order, the most at the top")
        if not after["over"]:
            hid = bands_hidden(after["line"])
            check(not hid, where + f": every card's name and number show at rest {hid}")
            check(after["bars"] == 0, where + ": the bars are gone once the card is placed")
    return n

OFF_SCREEN_JS = """
  const W = innerWidth;
  // The region buttons are a row you swipe sideways: the row itself must be on screen.
  return [...document.querySelectorAll('.ru button, .ru a, .ru [role=button]')].filter(b => {
    const row = b.closest('.ru-filters, .ru-shelf, .ru-subjtabs, .ru-shelfrow'), r = (row || b).getBoundingClientRect(), cs = getComputedStyle(b);  // Round 29 D1: a shelf is a row you swipe
    return b.getBoundingClientRect().width && cs.visibility !== 'hidden' && (r.left < -1 || r.right > W + 1);
  }).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 24) + ' [' + Math.round(b.getBoundingClientRect().left) + '..' + Math.round(b.getBoundingClientRect().right) + ']');
"""

def no_sideways(c, what):
    # Scroll width can't see anything off the LEFT edge, so look at every control too.
    off = c.eval(OFF_SCREEN_JS)
    check(not off, f"{what}: every button is on screen {off[:5]}")
    w = c.eval("return [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.querySelector('.ru').scrollWidth, document.querySelector('.ru').clientWidth]")
    check(w[0] <= w[1] and w[2] <= w[3], f"{what}: no sideways scroll {w}")
    pages = c.eval("return [...document.querySelectorAll('.ru-page')].map(p => [p.scrollWidth, p.clientWidth])")
    check(all(a <= b for a, b in pages), f"{what}: the page doesn't scroll sideways {pages}")

CONTRAST_JS = """
  // color-mix() computes to color(srgb r g b / a) with 0-1 channels: scale them, or a pastel reads as black.
  function rgb(s){ const m = s.match(/[\\d.]+/g); if (!m) return [0,0,0,0]; const v = m.map(Number);
    return /^color\\(srgb/.test(s) ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] === undefined ? 1 : v[3]] : v; }
  function lum(c){ const f = v => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }; return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); }
  // A gradient behind the text counts as every colour in it: the worst one decides.
  const alpha = (c) => (c[3] === undefined ? 1 : c[3]);
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * alpha(top) + under[i] * (1 - alpha(top))).concat(1);
  // Translucent layers (the world's lighter tiles) count too: they are worked out over what's beneath them.
  // Round 29 D1d: a topic's collage of four photos under a dark shade is a layer of its own behind its band's words, not an
  // ancestor; photos can't be measured, so such text is left out (null).
  function bgs(el){ const layers = []; const done = (list) => list.map((b) => layers.reduceRight((u, t) => over(t, u), b));
    for (; el; el = el.parentElement) { if (el.querySelector(':scope > .ru-coll') && el.querySelector(':scope > .shade')) return null;
      const cs = getComputedStyle(el); const c = rgb(cs.backgroundColor);
      if (alpha(c) > 0.99) return done([c]);
      if (/gradient/.test(cs.backgroundImage)) { const stops = (cs.backgroundImage.match(/rgba?\\([^)]*\\)/g) || []).map(rgb).filter(x => (x[3] === undefined ? 1 : x[3]) > 0.99); if (stops.length) return done(stops); }
      if (alpha(c) > 0) layers.push(c); }
    return done([[255,255,255,1]]); }
  const bad = [];
  const root = document.querySelector('.ru');
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.ru-sr') || el.closest('[aria-hidden=true]')) continue;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
    if (el.closest('.ru-overlay, .ru-hints, .ru-tour') === null && root.querySelector(':scope > .ru-overlay, :scope > .ru-hints, :scope > .ru-tour')) continue;
    const fg = rgb(cs.color), behind = bgs(el); if (!behind) continue;
    const ratio = Math.min(...behind.map(b => { const L1 = lum(over(fg, b)), L2 = lum(b); return (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); }));
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
    const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5;
    if (ratio < need) bad.push(el.textContent.trim().slice(0,30) + ' ' + ratio.toFixed(2) + ' < ' + need);
  }
  return bad;
"""

def play_on_screen(c, what):
    r = c.eval("const b=document.querySelector('[data-play=daily]'); if(!b) return null; const r=b.getBoundingClientRect(); return [r.top, r.bottom, innerHeight]")
    check(r is not None and r[0] >= 0 and r[1] <= r[2], f"{what}: the daily Play button is on screen without scrolling {r}")

def contrast(c, what):
    bad = c.eval(CONTRAST_JS)
    check(not bad, f"{what}: text contrast {bad[:4] if bad else 'ok'}")

def shot(c, name):
    c.sleep(0.5); c.shot(os.path.join(OUT, name))

# ---- the runs ----------------------------------------------------------------

def phone_c():
    return Chrome(390, 844, mobile=True)

def touch_on(c):
    c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)

def phone_home_hints():
    with phone_c() as c:
        touch_on(c)
        fresh(c, hints=True)
        no_sideways(c, "phone home"); contrast(c, "phone home light"); shot(c, "phone-home.png")
        play_on_screen(c, "phone home")
        # Round 29 (his picks D1, D4): Play opens on today's game (one game for everyone, Rank): the day, its number, the
        # way, its category, its two ends and Play; then the yellow box, the way chips and the shelves, every topic as a
        # collage. (The 11 Nov home's "Today's puzzle" heading, three tiles and four posters are retired: D1, D4.)
        kick = c.eval("return [...document.querySelectorAll('.ru-today2 .kick > *')].map(e => e.textContent)")
        name = c.eval("return document.querySelector('.ru-today2 .nm').textContent")
        said = c.eval("return [...document.querySelectorAll('.ru-today2 .ends > span')].map(e => e.textContent)")
        check(kick[0] == "Today" and kick[2] == "Rank" and name and len(said) == 2 and all(said), f"today's card says Today, its number and Rank, the day's category and its two ends ({kick!r}, {name!r}, {said!r})")
        extra = c.eval("return [...document.querySelectorAll('.ru-today2 .act *')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim())")
        check(extra == ["Play"], f"and one button, Play {extra}")
        topics = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=topics] .ru-tcoll .nm')].map(b => b.textContent.trim())")
        check(topics[:4] == ["Film and TV", "Sports", "Music", "Food"], f"every topic, the four India knows best first: Film and TV, Sports, Music, Food (Round 25) {topics[:4]}")
        first = c.eval("""const bar = document.querySelector('.ru-tabs').getBoundingClientRect().top;
          return ['[data-play=daily]', '.ru-yellow [data-act=beat-it]', '.ru-homecol > .ru-waychips'].map(q => document.querySelector(q).getBoundingClientRect().bottom <= bar)""")
        check(all(first), f"today's Play, the yellow box's Beat it and the way chips all show without scrolling {first}")
        check(c.eval("return !!document.querySelector('.ru-streakpill')"), "the streak sits at the top of the home")
        check(not c.eval("return !!document.querySelector('.ru-tab[data-tab=cats]')"), "no Categories tab")
        # His ruling (7 Nov 2026): nothing moves on the Today card.
        moving = c.eval("return [...document.querySelectorAll('.ru-today2, .ru-today2 *')].filter(e => getComputedStyle(e).animationName !== 'none').map(e => e.className)")
        check(not moving, f"nothing on the Today card is animated {moving}")
        c.resize(390, 664, mobile=True); time.sleep(0.3)
        play_on_screen(c, "phone home in Safari (390 by 664)")
        shot(c, "phone-home-664.png")
        c.resize(390, 844, mobile=True); time.sleep(0.2)
        start(c, "followers")
        check(c.eval("return !document.querySelector('.ru-hints-card')"), "no How to play box on the first game")
        # His rules: 8 Nov 2026, no tutorial a normal person doesn't need, and any hint goes with one tap; 11 Nov 2026,
        # "instead of question mark in game, make it a short and easy to follow tutorial that does not hinder the gameplay".
        check(c.eval("return !document.querySelector('.ru-hint') && !document.querySelector('.ru-help:not(.ru-gear)')"), "the first game has no hint box and no question mark")
        time.sleep(1.2)
        say = c.eval("const s = document.querySelector('.ru-coach .say'); return s ? s.textContent : ''")
        # 13 Nov 2026: a hand shows how, no words; Round 29 D2c: a finger carries a ghost of the card into the column.
        check(say == "" and c.eval("return !!document.querySelector('.ru-ctdemo .finger')"), f"the first game shows how with a finger carrying the card, no words ({say!r})")
        check(c.eval("return getComputedStyle(document.querySelector('.ru-coach')).pointerEvents") == "none", "  and every touch goes straight through to the game")
        contrast(c, "first game"); time.sleep(0.4); shot(c, "phone-hints.png")
        c.eval("document.querySelector('[data-act=gear]').click(); return 1"); time.sleep(0.3)
        c.eval("document.querySelector('.ru-sheet [data-act=rules]').click(); return 1"); time.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-hints-card')"), "How to play is in the game's gear")
        contrast(c, "rules"); shot(c, "phone-rules.png")
        c.eval("[...document.querySelectorAll('.ru-hints-card button')].find(b => b.textContent === 'Got it').click(); return 1"); time.sleep(0.1)
        check(not c.eval("return !!document.querySelector('.ru-hints-card')"), "Got it closes the rules")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        start(c, "followers")
        check(not c.eval("return !!document.querySelector('.ru-hint')"), "the hint is not shown again")

def phone_tap():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "followers", "tap", 10 if QUICK else 24, "phone", random.Random(7))
        shot(c, "phone-game.png"); contrast(c, "phone game light"); no_sideways(c, "phone game")

def phone_touch():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "founded", "touch", 8 if QUICK else 18, "phone", random.Random(8))

def slow_phone():
    """On a slow phone frames run long. Motion must stay steady, or a tile is flung off the screen."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        # The sum itself: from any long frame, it settles and never runs away.
        worst = c.eval("""let far = 0;
          for (const [k, d, dt] of [[1400, 70, 0.032], [900, 52, 0.032], [420, 34, 0.032], [1400, 70, 0.1], [1400, 70, 0.5]]) {
            let p = 0, v = 0;
            for (let i = 0; i < 400; i++) { [p, v] = RankUp.spring(p, v, 100, k, d, dt); far = Math.max(far, Math.abs(p)); }
            if (Math.abs(p - 100) > 1) far = 1e9;
          }
          return far""")
        check(worst < 160, f"motion settles even at very long frames (furthest {worst:.0f}, aiming for 100)")
        # And in play, with the phone's processor slowed to a crawl.
        c.send("Emulation.setCPUThrottlingRate", rate=8)
        play(c, "weight", "touch", 5 if QUICK else 8, "slow phone", random.Random(21))
        c.send("Emulation.setCPUThrottlingRate", rate=1)

def phone_keys():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "temperature", "keys", 6 if QUICK else 14, "phone", random.Random(9))

def phone_details_end():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "elevation", "tap", 6 if QUICK else 10, "phone", random.Random(10))
        if state(c)["over"]: c.eval("document.querySelector('[data-act=again]').click(); return 1"); wait_ready(c); time.sleep(0.4)
        c.eval("document.querySelector('.ru-ctcol .ru-ctcard').click(); return 1"); c.sleep(0.3)  # Round 29 D2c: a card in the column
        check(c.eval("return !!document.querySelector('.ru-detail')"), "tapping a card shows its details")
        contrast(c, "details"); shot(c, "phone-details.png")
        src = c.eval("const a=document.querySelector('.ru-detail a'); return a && [a.textContent, a.href]")
        host = src[1].split("/")[2] if src else ""
        named = src[0].replace("Source: ", "") if src else ""
        check(src and ((named == "Wikipedia") == ("wikipedia.org" in host)) and (named == "Wikipedia" or host.endswith(named) or named in ("Wikidata", "Internet Archive")), f"the details name the card's real source ({src})")
        names = c.eval("""return ['https://www.forbes.com/x', 'https://registrar.fas.harvard.edu/y', 'https://en.wikipedia.org/wiki/Z', 'https://www.bbc.co.uk/a', 'https://fdc.nal.usda.gov/b'].map(RankUp.sourceName)""")
        check(names == ["forbes.com", "harvard.edu", "Wikipedia", "bbc.co.uk", "usda.gov"], f"a source is named by its site, not always Wikipedia ({names})")
        check(not c.eval("return /Above it|Below it/.test(document.querySelector('.ru-detail').textContent)"), "the details don't repeat what is either side: it's on the board")
        key(c, "Escape"); c.sleep(0.2)
        check(not c.eval("return !!document.querySelector('.ru-detail')"), "Escape closes the details")
        fresh(c); start(c, "speed")
        for _ in range(3):
            st = state(c)
            vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
            do_move(c, "tap", 0 if truth else len(vals)); wait_ready(c)
        check(c.eval("return !!document.querySelector('.ru-panel')"), "three wrong drops show the end panel")
        check(c.eval("return document.querySelector('.ru').dataset.state") == "over", "state is over")
        shot(c, "phone-end.png"); contrast(c, "end panel")
        got = c.eval("return (document.querySelector('.ru-got')||{}).textContent || ''")
        facts = [f for f in FACT.values() if f]
        check(not re.search(r"missed this one|too low|too high|closest call", got) and (not got or any(got.endswith(f) for f in facts)), f"the end panel's box holds a tile's name and its fact, nothing about how you placed it ({got!r})")
        # Round 23: Review takes See path's place on the end of a Rank game (checked opening from History below).
        check(c.eval("return !!document.querySelector('.ru-panel [data-act=review]') && !document.querySelector('.ru-panel [data-act=path]')"), "the end has Review, in place of See path")
        # Share: the words carry a way in, and the picture draws.
        c.eval("""window.__shared = null; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared = { text: d.text, files: (d.files || []).length }; };
          document.querySelector('[data-act=share]').click(); return 1"""); time.sleep(0.5)
        shared = c.eval("return window.__shared") or {}
        check("Can you beat me" in (shared.get("text") or "") and "?c=" in shared["text"], f"a shared result has a link to the same tiles ({shared})")
        check(shared.get("files") == 1, f"a shared result carries the picture ({shared})")
        # A share sheet that can't open still does something: it copies instead.
        c.eval("""window.__copied = null; navigator.share = async () => { throw new DOMException('no', 'NotAllowedError'); };
          Object.defineProperty(navigator, 'clipboard', {value: {writeText: async (t) => { window.__copied = t; }}, configurable: true});
          document.querySelector('[data-act=share]').click(); return 1"""); time.sleep(0.5)
        check("Can you beat me" in (c.eval("return window.__copied") or ""), "if the share sheet can't open, the result is copied instead")
        art = c.eval("""const k = document.createElement('canvas'); RankUp.drawShare(k, {heading:'RankUp No. 6', name:'Spotify streams', score:'6 of 8', marks:[true,true,false,true,true,true,false,true]});
          const d = k.getContext('2d').getImageData(0,0,k.width,k.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4000) seen.add(d[i]+','+d[i+1]+','+d[i+2]);
          window.__share = k.toDataURL('image/png'); return seen.size""")
        check(art >= 3, f"the share picture is drawn ({art} colours)")
        import base64
        open(os.path.join(OUT, "share.png"), "wb").write(base64.b64decode(c.eval("return window.__share").split(",")[1]))
        c.eval("document.querySelector('[data-act=again]').click(); return 1"); wait_ready(c)
        check(not c.eval("return !!document.querySelector('.ru-panel')") and state(c)["hearts"] == 3, "Play again starts a fresh game")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.state") == "home" and not c.eval("return !!document.querySelector('.ru-overlay')"), "Exit goes back to the home it was opened from, nothing left on top")
        # Review, from History: every tile of the game just played, and a tap on one shows its fact.
        tap(c, "[data-tab=learned]"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-hgame[data-mode=classic]').click(); return 1"); time.sleep(0.6)
        check(c.eval("return document.querySelector('.ru').dataset.state") == "review" and c.eval("return document.querySelectorAll('.ru-rvrow.tile').length") >= 4, "a game in History opens its Review, with every tile")
        no_sideways(c, "review"); contrast(c, "review"); shot(c, "phone-review.png")
        c.eval("const r = [...document.querySelectorAll('.ru-rvrow')].find(r => r.querySelector('.more')); if (r) r.click(); return 1"); time.sleep(0.2)
        check(c.eval("const o = document.querySelector('.ru-rvrow.open .more'); return !!o && getComputedStyle(o).display !== 'none'"), "a tap on a tile in Review shows its fact")

def phone_long_path():
    """A long line on the Card Table (Round 29 D2c): at rest the column scrolls; while dragging it fans open around the
    finger so the whole line is on screen and every space is within reach; back over the hand, nothing is placed."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "followers")
        for _ in range(14):   # build a line taller than the screen, all right
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t_["id"]] for t_ in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c); time.sleep(0.15)
        sizes = c.eval("const b=document.querySelector('.ru-ctcol'); return [b.scrollHeight, b.clientHeight]")
        check(sizes[0] > sizes[1] + 100, f"the line is taller than the screen at rest {sizes}")
        n = len(state(c)["line"])
        # Scrolled to the middle: wherever you are, a drag gathers it all.
        c.eval("const b=document.querySelector('.ru-ctcol'); b.scrollTop = (b.scrollHeight-b.clientHeight)/2; return 1"); time.sleep(0.2)
        steady_hand(c)
        hx, hy = hand_center(c)
        top = c.eval("return document.querySelector('.ru-ctcol').getBoundingClientRect().top")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seen, y, moved_at_top = [], hy, None
        while y > top - 60:
            y -= 4
            c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": y}]); time.sleep(0.03)
            o = c.eval(SLOT_JS)
            if o and (not seen or seen[-1] != o["space"]): seen.append(o["space"])
            if seen and seen[-1] == n: moved_at_top = hy - y; break
        check(seen and sorted(set(seen)) == list(range(0, n + 1)) and seen[-1] == n, f"pulling up opens every space on the way to the top ({seen})")
        col = c.eval("return document.querySelector('.ru-ctcol').getBoundingClientRect().height")
        check(moved_at_top is not None and moved_at_top <= col + 60, f"the top space is reached with the finger over the column: {moved_at_top} px of a {col:.0f} px column")
        time.sleep(0.5)
        vis = c.eval("""const b=document.querySelector('.ru-ctcol').getBoundingClientRect(), all=[...document.querySelectorAll('.ru-ctcol .ru-ctcard')];
          return [all.filter(t=>{const r=t.getBoundingClientRect();return r.top>=b.top-1&&r.top<=b.bottom+1}).length, all.length]""")
        check(vis[0] == vis[1], f"every card is on screen during the drag {vis}")
        shot(c, "phone-long-drag.png")
        # (Round 29 D2c: away from the gap the cards close to slim bands by design, so "every number shows" is the rest's rule.)
        for i in range(1, 20): c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": y + (hy + 4 - y) * i / 19}]); time.sleep(0.01)
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.8)
        check(len(state(c)["line"]) == n and not c.eval("return !!document.querySelector('.ru-ctfly')"), "bringing the card back to the hand places nothing")
        over = c.eval("""const b=document.querySelector('.ru-ctcol').getBoundingClientRect(), all=[...document.querySelectorAll('.ru-ctcol .ru-ctcard')];
          return all.filter(t=>{const r=t.getBoundingClientRect();return r.top>=b.top-1&&r.top+52<=b.bottom+1}).length""")
        check(5 <= over <= 10, f"at rest the column scrolls again, showing about 6 to 9 cards' names and numbers ({over})")
        hid = bands_hidden(state(c)["line"])
        check(not hid, f"  and at rest no card's name and number is covered {hid}")
        shot(c, "phone-long-rest.png")

def settle_hand(c): steady_hand(c)

def phone_round2():
    """Round 2, on the Card Table (Round 29 D2c): the start fills the table, let go off to the side, put back, a burst at
    5 in a row, each card its photo or its category's drawing, the end's drawing. (The road's scenery, signposts and
    small + spaces are retired with the road: D2c.)"""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "followers")
        geo = c.eval("""const b=document.querySelector('.ru-ctcol').getBoundingClientRect(), t=[...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(e => e.getBoundingClientRect());
          return [b.top, b.bottom, Math.min(...t.map(r => r.top)), Math.max(...t.map(r => r.bottom)), t.length]""")
        check(geo[4] >= 2 and geo[3] - geo[2] >= (geo[1] - geo[0]) * 0.6, f"the cards it starts with fill most of the table, big photos while the line is short {geo}")
        # Let go off to the side: pull up to a space, wander off to the far left edge, let go: it keeps the space.
        settle_hand(c)
        st = state(c); vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
        hx, hy = hand_center(c)
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        at = seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 4)
        c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": 6, "y": at or hy}]); time.sleep(0.3)
        check((c.eval(SLOT_JS) or {}).get("space") == 1, "wandering off to the side keeps the space that was open")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
        wait_ready(c); time.sleep(0.5)
        after = state(c); ids = [t["id"] for t in after["line"]]
        check(st["hand"] in ids, "letting go off to the side still places the card in the open space")
        check(after["stickers"][len(st["stickers"]):][:1] == (["ok"] if truth == 1 else ["bad"]), "judged at the space that was open")
        settle_hand(c)
        st = state(c); hx, hy = hand_center(c)
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seek(c, 0, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 4)
        # Put back: pull up over the column, then back to where it started, let go.
        c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": hy + 4}]); time.sleep(0.3)
        check(c.eval(SLOT_JS) is None, "back at the hand, no space is open")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
        time.sleep(0.6); after = state(c)
        check(after["hand"] == st["hand"] and len(after["line"]) == len(st["line"]) and after["hearts"] == st["hearts"],
              "letting go there puts the card back: nothing placed, no heart lost")
        # Streak burst at 5 in a row.
        burst = None
        for _ in range(8):
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]]))
            t0 = time.time()
            while time.time() - t0 < 1.5 and not burst:
                burst = c.eval("return (document.querySelector('.ru-burst')||{}).textContent"); time.sleep(0.05)
            wait_ready(c)
            if burst: break
        check(bool(burst) and "in a row" in burst, f"a burst marks every 5 in a row ({burst!r})")
        shot(c, "phone-burst.png")
        # Round 27, Big Picture: each card carries its own photo or its category's drawing.
        pics = c.eval("return [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(t => !!t.querySelector('.pic img, .pic .ru-ctart'))")
        check(len(pics) >= 5 and all(pics), f"every card shows its photo or its category's drawing {pics}")
        wait_ready(c); time.sleep(1.8)
        contrast(c, "Card Table game")
        # End art: lose on purpose.
        for _ in range(4):
            st = state(c)
            if st["over"] or not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
            do_move(c, "tap", 0 if truth else len(vals)); wait_ready(c)
        art = c.eval("const a=document.querySelector('.ru-end-art'); return a && a.dataset.art")
        title = c.eval("return (document.querySelector('#ru-end-title')||{}).textContent")
        check(art in ("trophy", "medal", "flag"), f"the end panel has its drawing ({art}, '{title}')")
        sub = c.eval("return (document.querySelector('.ru-end-sub')||{}).textContent || ''")
        check(title.endswith(" right") and "New best" in sub and art == "trophy", f"a first 5+ in a row is a new best, with a trophy ('{title}', '{sub}', {art})")
        shot(c, "phone-end-art.png"); contrast(c, "end art")

def level_now(c):
    return c.eval("return document.querySelector('.ru').dataset.world")

# (pick_level, the difficulty on a category's sheet, went with the sheet and the levels: Round 29 D1, D3.)

def rects_overlap(a, b):
    return a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1

HOME_ONLY = ("[data-act=carry]", "[data-act=topics]")

def home_first(c, selector):
    """The ways to play are on the home; Settings opens from You."""
    if selector in HOME_ONLY and not c.eval(f"return !!document.querySelector({json.dumps(selector)})"): to_home(c)
    if selector == "[data-act=settings]" and not c.eval(f"return !!document.querySelector({json.dumps(selector)})"): to_page(c, "you", "you")

def tap(c, selector, wait=0.2):
    """A real tap at the control's place on screen, after scrolling it into view,
    and only if the control is what's actually there (not covered by the tab bar)."""
    home_first(c, selector)
    c.eval(f"document.querySelector({json.dumps(selector)}).scrollIntoView({{block:'center'}}); return 1"); time.sleep(0.15)
    x, y = center(c, selector)
    on = c.eval(f"const e = document.elementFromPoint({x},{y}); return !!e && !!e.closest({json.dumps(selector)})")
    check(on, f"{selector} is what's at its place on screen")
    click(c, x, y); time.sleep(wait)

def ru_state(c): return c.eval("return document.querySelector('.ru').dataset.state")

def type_text(c, selector, text):
    tap(c, selector, 0.1)
    c.eval(f"const e = document.querySelector({json.dumps(selector)}); e.value = ''; e.dispatchEvent(new Event('input', {{bubbles: true}})); return 1")
    c.send("Input.insertText", text=text); time.sleep(0.15)

# Round 29 D1: every category's card (.ru-ccard) is on All topics; a search shows them.
CARDS_JS = """return [...document.querySelectorAll('.ru-regions .ru-ccard')].filter(b => !b.hidden).map(b => b.dataset.deck)"""
SHOWN_JS = """return [...document.querySelectorAll('.ru-regions .ru-ccard')].filter(b => !b.hidden && b.getBoundingClientRect().width).map(b => b.dataset.deck)"""

def phone_hub():
    """Every category, on All topics: each topic as a collage (Round 29 D1d), every category found by a search, topic by
    topic; a card is its photo or drawing, its name, and its best in the way chosen or New (D1; it was a medal per
    difficulty, retired with the levels, D3); nothing overlaps."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        to_catalog(c)
        cards = c.eval(CARDS_JS)
        check(len(cards) == len(SHOWN) and set(cards) == set(SHOWN), f"every category shown here is on All topics ({len(cards)} of {len(SHOWN)})")
        want = ["Sport", "Film and TV", "Music", "Games", "Celebrities", "World", "History", "Nature and science", "Food and drink", "Everyday things"]
        order = []
        for d in cards:
            g = GROUP.get(d)
            if not order or order[-1] != g: order.append(g)
        check(order == [g for g in want if g in order] and len(order) == len(set(order)), f"categories come topic by topic, in order {order}")
        colls = c.eval("return [...document.querySelectorAll('.ru-tcolls .ru-tcoll')].map(b => (r => [r.left, r.top, r.right, r.bottom])(b.getBoundingClientRect()))")
        clash = next(((i, k) for i in range(len(colls)) for k in range(i + 1, len(colls)) if rects_overlap(colls[i], colls[k])), None)
        check(len(colls) >= 12 and clash is None, f"every topic and pack is a collage, none overlapping ({len(colls)}, {clash})")
        check(not c.eval("return !!document.querySelector('.ru-ccard .badge:not(.new), .ru-medal')"), "no bests before playing")
        # His ruling (7 Nov 2026): a category card is its name and a picture; no examples, no number. (Round 26: a category
        # added in the last two weeks wears New until it's played; Round 29: the heart sits on the card, apart from it.)
        art = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard')].filter(b => { const g = b.querySelector('.go'), t = g.querySelector('.badge.new'); return g.querySelector('.ru-win .ru-art svg') && g.textContent.trim() === b.querySelector('.ru-cat-name').textContent + (t ? t.textContent : ''); }).length")
        check(art == len(SHOWN), f"every card is its picture and its name, nothing else (a new one: its New tag) ({art} of {len(SHOWN)})")
        today = c.eval("return RankUpEngine.utcDay()")
        tagged = sorted(c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard .badge.new')].map(t => t.closest('.ru-ccard').dataset.deck)"))
        recent = sorted(d for d in SHOWN if ADDED.get(d) and 0 <= (_dt.date.fromisoformat(today) - _dt.date.fromisoformat(ADDED[d])).days < 14)
        check(tagged == recent, f"  and only the categories added in the last two weeks wear New {tagged[:12]}")
        # The page itself scrolls (no box inside it).
        c.eval("window.scrollTo(0, 400); return 1"); time.sleep(0.25)
        sc = c.eval("return [scrollY, document.querySelector('.ru-page').scrollHeight <= document.querySelector('.ru-page').clientHeight + 1]")
        check(sc[0] >= 100 and sc[1], f"All topics scrolls as the web page {sc}")
        c.eval("window.scrollTo(0, 0); return 1"); time.sleep(0.15)
        # Search, by name or by what is measured.
        type_text(c, ".ru-search-in", "speed")
        found = c.eval(SHOWN_JS)
        # Round 27: tiles named Speed Racer (anime) and IShowSpeed (YouTube) bring their categories too; Speed is still there.
        check("speed" in found and len(found) <= 5, f"searching 'speed' finds Speed ({found})")
        boxes = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard')].filter(b => b.getBoundingClientRect().width).map(b => (r => [r.left, r.top, r.right, r.bottom])(b.getBoundingClientRect()))")
        clash = next(((i, k) for i in range(len(boxes)) for k in range(i + 1, len(boxes)) if rects_overlap(boxes[i], boxes[k])), None)
        check(clash is None, f"no two category cards overlap {clash}")
        type_text(c, ".ru-search-in", "zzqx")
        check(c.eval(SHOWN_JS) == [] and "No category matches" in c.eval("return document.querySelector('.ru-empty').textContent"), "a search that finds nothing says so")
        contrast(c, "empty search")
        type_text(c, ".ru-search-in", "")
        check(c.eval(SHOWN_JS) == [] and c.eval("return !document.querySelector('.ru-tcolls').hidden"), "clearing the search brings the topics back")
        # A bronze medal: 5 in a row on Height, then lose.
        start(c, "height")
        for _ in range(7):
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t_["id"]] for t_ in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        for _ in range(4):
            st = state(c)
            if st["over"] or not st["hand"]: break
            vals = [VALUE[t_["id"]] for t_ in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
            do_move(c, "tap", 0 if truth else len(vals)); wait_ready(c)
        sub = c.eval("return (document.querySelector('.ru-end-sub')||{}).textContent || ''")
        check("earned bronze" in sub, f"the end panel says a medal was earned ({sub!r})")
        c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
        pill = c.eval("return (document.querySelector('.ru-streakpill')||{}).textContent || ''")
        check(pill.strip().isdigit(), f"the pill at the top is the streak ({pill!r})")
        to_catalog(c); c.eval("document.querySelector('.ru-tcoll[data-topic=World] .go').click(); return 1"); time.sleep(0.3)
        badge = c.eval("const m=document.querySelector('.ru-cgrid [data-deck=height] .badge'); return m && m.textContent")
        check(badge is not None and re.match(r"Best \d+$", badge) and int(badge.split()[1]) >= 5, f"the Height card shows its best in Rank, the way chosen ({badge})")
        shot(c, "phone-hub-medal.png"); contrast(c, "categories with a best")
        # Leaving mid-game keeps what you earned: 5 in a row on Speed, then Exit.
        start(c, "speed")
        for _ in range(6):
            st = state(c)
            vals = [VALUE[t_["id"]] for t_ in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(ru_state(c) in ("home", "topics"), "Exit from a game goes back where it was opened")
        to_catalog(c)
        kept = c.eval("const m=document.querySelector('.ru-regions [data-deck=speed] .badge'); return m && m.textContent")
        check(kept is not None and kept.startswith("Best ") and int(kept.split()[1]) >= 5, f"Exit mid-game keeps the best ({kept})")
        # (Round 29 D3: medals and bests per difficulty are retired; every game climbs.)

def desktop_home():
    with Chrome(1280, 800) as c:
        c.resize(1280, 840); fresh(c)   # a computer screen, with the browser's own bars taken off
        play_on_screen(c, "desktop home")
        bar = c.eval("const r = document.querySelector('.ru-tabs').getBoundingClientRect(); return [r.left, r.right, r.bottom, innerWidth, innerHeight]")
        check(bar[0] == 0 and bar[1] < 260 and bar[2] >= bar[4] - 1, f"on a computer the menu runs down the left {bar}")
        # Round 29 D1: the four posters in a row are retired; on a computer the topics' collages sit in rows of several.
        row = c.eval("return [...document.querySelectorAll('.ru-shelfsec[data-shelf=topics] .ru-tcoll')].map(b => Math.round(b.getBoundingClientRect().top))")
        check(len(row) >= 8 and row.count(row[0]) >= 4, f"on a computer the topics sit four or more to a row {row[:8]}")
        no_sideways(c, "desktop home"); contrast(c, "desktop home"); shot(c, "desktop-home.png")
        set_switch(c, "theme")
        to_home(c); contrast(c, "desktop home dark"); shot(c, "desktop-home-dark.png")

def set_switch(c, act):
    """Settings is a page of its own (from You): open it, flip one switch, come back."""
    tap(c, "[data-act=settings]"); check(ru_state(c) == "settings", "the gear opens Settings")
    tap(c, f"[data-act={act}]")
    tap(c, "[data-act=back]")

def phone_pages():
    """The tab bar, You, Settings (sound, dark, less motion, rules, about, reset)."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        tabs = c.eval("return [...document.querySelectorAll('.ru-tab')].map(t => t.textContent.trim())")
        check(tabs == ["Play", "History", "Friends", "You"], f"four tabs along the bottom (Learned is History, his note 11 Nov 2026) {tabs}")
        check(c.eval("return document.querySelector('.ru-tab[aria-current=page]').dataset.tab") == "play", "Play is the current tab at home")
        start(c, "followers")
        place_right(c); place_right(c); place_wrong(c); place_wrong(c)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        tap(c, "[data-tab=you]")
        check(ru_state(c) == "you", "the You tab opens your numbers")
        boxes = c.eval("return [...document.querySelectorAll('.ru-ystat')].map(b => b.querySelector('b').textContent + ' ' + b.querySelector('span').textContent)")
        check(boxes[:3] == ["1 game played", "4 tiles placed", "50% placed right"], f"You counts the game as it was played {boxes}")
        # Round 29 D3 (You's D1): bests per way, no level to choose; Rank's best in a row is the climb's.
        best = c.eval("return [...document.querySelectorAll('.ru-bests .row')].map(r => r.querySelector('.nm b').textContent + ' ' + r.querySelector('.v').textContent)")
        check(best[-1:] == ["Rank 2"] and not c.eval("return !!document.querySelector('.ru-minilevels')"), f"Rank's best in a row is shown, with no level to choose ({best!r})")
        case = c.eval("return [...document.querySelectorAll('.ru-medalbox .ru-micon')].map(b => b.dataset.deck + ':' + b.dataset.m)")
        check(len(case) == 5 and case[0] == "followers:none" and all(x.endswith(":new") for x in case[1:]), f"the medal box: one row of icons, what you've played first ({case})")
        tap(c, "[data-act=medals]"); time.sleep(0.3)
        check(ru_state(c) == "medals" and c.eval("return document.querySelectorAll('.ru-case-item').length") == len(SHOWN), "See all opens every category shown here")
        c.eval("history.back(); return 1"); time.sleep(0.3)
        check(ru_state(c) == "you", "and Back returns to You")
        no_sideways(c, "you"); contrast(c, "you"); shot(c, "phone-you.png")
        tap(c, "[data-tab=learned]")
        check(ru_state(c) == "notes", "the Learned tab opens the notebook")
        tap(c, "[data-tab=you]")
        tap(c, "[data-act=settings]")
        check(ru_state(c) == "settings", "Settings opens from You")
        no_sideways(c, "settings"); contrast(c, "settings"); shot(c, "phone-settings.png")
        # Sound: on until turned off, and remembered.
        check(c.eval("return document.querySelector('[aria-label=Sound] [aria-checked=true]').dataset.v") == "2", "sound starts at Medium: a game is played with its sounds")
        tap(c, "[aria-label=Sound] [data-v='0']")
        c.goto(BASE, settle=0.6); wait_ready(c)
        tap(c, "[data-act=settings]")
        check(c.eval("return document.querySelector('[aria-label=Sound] [aria-checked=true]').dataset.v") == "0", "the sound choice is remembered")
        tap(c, "[aria-label=Sound] [data-v='2']")
        # Less motion: the player's choice, kept.
        check(c.eval("return document.querySelector('[data-act=motion]').getAttribute('aria-checked')") == "false", "full motion here by default (the device didn't ask for less)")
        tap(c, "[data-act=motion]")
        check(c.eval("return document.querySelector('.ru').dataset.motion") == "reduce", "Less motion takes effect at once")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.motion") == "reduce", "Less motion is remembered")
        tap(c, "[data-act=settings]"); tap(c, "[data-act=motion]")
        check(c.eval("return document.querySelector('.ru').dataset.motion") == "full", "and can be turned off again")
        # Dark, from Settings.
        tap(c, "[data-act=theme]")
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "dark", "Dark theme switches at once")
        contrast(c, "settings dark"); shot(c, "phone-settings-dark.png")
        tap(c, "[data-act=theme]")
        # How to play and About open from here, with no game going.
        tap(c, "[data-act=rules]")
        # 13 Dec 2026: How to play shows the tour of the three ways on Play (it replaced the old hints card there).
        time.sleep(0.8)
        check(c.eval("return !!document.querySelector('.ru-tour .ru-tourcard') && document.querySelector('.ru').dataset.state === 'home'"), "How to play opens from Settings (the tour of the three ways, on Play)")
        contrast(c, "rules from settings")
        key(c, "Escape"); time.sleep(0.3)
        check(not c.eval("return !!document.querySelector('.ru-tour')"), "Escape closes the tour")
        tap(c, "[data-act=settings]")
        tap(c, "[data-act=about]")
        about = c.eval("return (document.querySelector('.ru-about')||{}).textContent || ''")
        check("Wikipedia" in about and f"{len(SHOWN)} categories" in about and "report it" in about, f"About says where the numbers come from ({about[:60]!r})")
        contrast(c, "about")
        tap(c, ".ru-about [data-act=close]")
        check(not c.eval("return !!document.querySelector('.ru-about')"), "Close shuts About")
        # Reset: asks first; Cancel keeps everything; Delete keeps only the settings.
        c.eval("""localStorage.setItem('rankup:rankup:volume', '1'); return 1""")
        tap(c, "[data-act=reset]")
        check(c.eval("return document.activeElement && document.activeElement.dataset.act") == "reset-no", "the safe choice, Cancel, has the focus")
        contrast(c, "reset question"); shot(c, "phone-reset.png")
        tap(c, "[data-act=reset-no]")
        check(c.eval("return !!localStorage.getItem('rankup:rankup:stats')"), "Cancel keeps your progress")
        tap(c, "[data-act=reset]"); tap(c, "[data-act=reset-yes]")
        left = c.eval("return Object.keys(localStorage).filter(k => k.startsWith('rankup:rankup:')).map(k => k.slice(14)).sort()")
        hist = c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:history') || '[]').length")
        check(set(left) - {"history"} <= {"theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level"} and "volume" in left and hist == 0, f"Delete clears progress but keeps settings (an empty History list is made again at once) {left}")
        # Round 29 D1b: after a reset the device is new again, so Play first asks for favourites.
        check(ru_state(c) == "welcome", f"after a reset Play asks for favourites again, as on a first visit ({ru_state(c)})")
        tap(c, "[data-act=skip]"); wait_ready(c)
        check(ru_state(c) == "home" and c.eval("return (document.querySelector('.ru-streakpill')||{}).textContent") == "0", "and the streak is back to 0")

def phone_archive():
    """Past trivia: every day from the first, each the same for everyone; a past
    day plays like the day itself but doesn't count towards days in a row."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        tap(c, "[data-tab=learned]"); tap(c, "[data-act=archive]")
        check(ru_state(c) == "archive", "Past puzzles opens from History (Round 29 D1f; was the home, Round 28)")
        rows = c.eval("return [...document.querySelectorAll('.ru-arow')].map(r => [r.dataset.day, r.querySelector('.tx b').textContent, r.querySelector('.no').textContent])")
        # Worked out here, independently: which category each day's puzzle is.
        expect = c.eval("""const E = window.RankUpEngine;
          // Round 28: the category list (decks-meta.json) holds retired categories too, as the game's day pool does
          return fetch('dist/decks-meta.json').then(r => r.json()).then(all => {
            const out = [];
            for (let t = Date.parse(E.utcDay() + 'T00:00:00Z') - 864e5; t >= Date.parse('2026-11-01T00:00:00Z'); t -= 864e5) {
              const day = new Date(t).toISOString().slice(0, 10);
              // A category counts from the day it was added ("since") and leaves on "dailyUntil": past days never change.
              // A fan pack's categories ("daily": false) are never everyone's puzzle (engine.js dailyDeck).
              const ds = all.decks.filter(d => d.daily !== false && (!d.since || d.since <= day) && (!d.dailyUntil || day <= d.dailyUntil)).sort((a, b) => a.id < b.id ? -1 : 1);
              out.push([day, ds[Math.floor(E.rng(E.hash('rankup:' + day))() * ds.length)].name]); }
            return out; })""")
        check([r[:2] for r in rows] == expect, f"one row per day since the first, newest first, each with its own category ({len(rows)} rows)")
        check(rows[-1][2] == "No. 1", f"the oldest is No. 1 ({rows[-1][2]})")
        no_sideways(c, "past puzzles"); contrast(c, "past puzzles"); shot(c, "phone-archive.png")
        if len(rows) < 2:
            return
        day, name = rows[1][0], rows[1][1]
        tap(c, f".ru-arow[data-day='{day}']"); wait_ready(c)
        check(c.eval("return document.querySelector('.ru-title').textContent") == name, f"a past day plays its own category ({name})")
        # A day before 28 Nov 2026 keeps its 8 tiles; from then today's game is ten, climbing (Round 29 A5).
        length = int(re.sub(r"\D", " ", c.eval("return document.querySelector('.ru-ct .ru-streak').textContent")).split()[-1])
        k = 0
        while True:
            st = state(c)
            if st["over"] or not st["hand"]: break
            place_right(c); k += 1
        time.sleep(0.6)
        check(k == length == (8 if day < "2026-11-28" else 10) and "%d of %d" % (length, length) in c.eval("return document.querySelector('#ru-end-title').textContent"), f"a past puzzle is played as it was on its day: {length} tiles ({k})")
        check(not c.eval("return !!document.querySelector('.ru-next')") and c.eval("return !!document.querySelector('.ru-panel [data-act=archive]')"), "its end offers Past puzzles, not a countdown to the next one")
        check(c.eval("return localStorage.getItem('rankup:rankup:dailyDays')") is None, "a past day doesn't count towards days in a row")
        tap(c, ".ru-panel [data-act=archive]")
        done = c.eval("const r = document.querySelector(" + json.dumps(f".ru-arow[data-day='{day}']") + "); return [r.classList.contains('done'), r.textContent]")
        check(done[0] and "%d of %d" % (length, length) in done[1], f"the row then shows the result ({done[1]!r})")
        check(c.eval("return !!document.querySelector('.ru-arow:not(.done)')"), "the other days are still there to play")

def tiles_now(c):
    return [t_["id"] for t_ in state(c)["line"]]

def phone_carry():
    """Close the page midway, come back, carry on: the same tiles, the same next
    tile, the same hearts. Normal games and World Tours."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        check(not c.eval("return !!document.querySelector('.ru-carry')"), "no unfinished game to begin with")
        start(c, "followers")
        place_right(c); place_wrong(c); place_right(c)
        before = state(c)
        streak = c.eval("return document.querySelector('.ru-streak').textContent")
        c.goto(BASE, settle=0.6); wait_ready(c)   # the page is closed and opened again
        card = c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''")
        # His note, 14 Nov 2026: the card says the category and Continue; no count of tiles or hearts.
        check("instagram followers" in card.lower() and "placed" not in card and "heart" not in card, f"home offers the unfinished game: its category, the way played, Continue; no counts ({card!r})")
        contrast(c, "carry on card"); shot(c, "phone-carry.png")
        tap(c, "[data-act=carry]"); wait_ready(c)
        after = state(c)
        check(tiles_now(c) == [t_["id"] for t_ in before["line"]] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"],
              "carrying on: the same tiles, the same next tile, the same hearts")
        check(c.eval("return document.querySelector('.ru-streak').textContent") == streak, f"and the same streak ({streak})")
        check(c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:stats')).tiles") == 3, "carrying on doesn't count the old tiles twice")
        while True:
            st = state(c)
            if st["over"] or not st["hand"]: break
            place_wrong(c)
        time.sleep(0.6)
        c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
        check(not c.eval("return !!document.querySelector('.ru-carry')"), "a finished game is no longer offered")
        # A World Tour (a mix of every topic, in Trivia), left in the middle of a stop.
        start(c, None)
        tap(c, "[data-act=go]")
        for _ in range(5): place_right(c)
        time.sleep(0.6)
        stop2 = c.eval("return (document.querySelector('#ru-stop-title') || {}).textContent || ''")
        tap(c, "[data-act=go]")
        place_right(c); place_wrong(c)
        before = state(c)
        right = c.eval("return document.querySelector('.ru-streak').textContent")
        c.goto(BASE, settle=0.6); wait_ready(c)
        card = c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''")
        check("World Tour, stop 2 of 8" in card and "right" not in card, f"home offers the unfinished tour, its stop and Continue only ({card!r})")
        tap(c, "[data-act=carry]"); wait_ready(c)
        after = state(c)
        if not check(tiles_now(c) == [t_["id"] for t_ in before["line"]] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"],
              "the tour carries on at the same stop: same tiles, next tile and hearts"):
            return  # what follows plays on from that stop: on a different game it can't be judged
        check(c.eval("return document.querySelector('.ru-streak').textContent") == right and stop2.endswith(c.eval("return document.querySelector('.ru-title').textContent")),
              f"with the same count ({right}) at the same stop ({stop2})")
        for _ in range(3): place_right(c)
        time.sleep(0.6)
        stop3 = c.eval("return (document.querySelector('#ru-stop-title') || {}).textContent || ''")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check("stop 3 of 8" in c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''"), "between stops, it carries on at the next one")
        tap(c, "[data-act=carry]"); wait_ready(c)
        check(c.eval("return (document.querySelector('#ru-stop-title')||{}).textContent") == stop3, f"with that stop's card ({stop3})")
        if c.eval("return !!document.querySelector('[data-act=go]')"): tap(c, "[data-act=go]")
        check(state(c)["hearts"] == 2, f"hearts still carried from stop 2 ({state(c)['hearts']})")

def phone_report():
    """Report a mistake: say what's wrong, and the player's own email app opens with
    the report written. Nothing is sent by the game."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "followers")
        place_right(c); time.sleep(0.3)
        tile = state(c)["line"][-1]["id"]
        c.eval("document.querySelector(" + json.dumps('.ru-ctcol .ru-ctcard[data-id="' + tile + '"]') + ").click(); return 1"); time.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-detail [data-act=report]')"), "each card's details offer Report a mistake")
        tap(c, ".ru-detail [data-act=report]")
        picks = c.eval("return [...document.querySelectorAll('.ru-pick')].map(b => b.textContent)")
        check(len(picks) == 6 and picks[0] == "The number" and "The translation" in picks, f"it asks what's wrong {picks}")
        check(c.eval("return document.querySelector('[data-act=send-report]').disabled"), "nothing to send until you say what's wrong")
        contrast(c, "report"); no_sideways(c, "report"); shot(c, "phone-report.png")
        tap(c, ".ru-pick")
        check(not c.eval("return document.querySelector('[data-act=send-report]').disabled"), "choosing one makes it ready")
        type_text(c, ".ru-textarea", "It should be lower, see the page.")
        c.eval("window.__mail = null; HTMLAnchorElement.prototype.click = function () { window.__mail = this.href; }; return 1")
        tap(c, "[data-act=send-report]")
        mail = c.eval("return window.__mail") or ""
        from urllib.parse import unquote, urlparse, parse_qs
        u = urlparse(mail); q = parse_qs(u.query)
        body = q.get("body", [""])[0]
        check(u.scheme == "mailto" and u.path == "agoshbaranwal@gmail.com", f"the email goes to the address the site gives ({u.scheme}:{u.path})")
        check(tile in body and "What's wrong: The number" in body and "It should be lower" in body and "Source: http" in body,
              f"the email names the tile, what's wrong, the note and the source ({body[:90]!r})")
        check("Email it to" in c.eval("return document.querySelector('.ru-detail [role=status]').textContent"), "and says what to do if no email app opened")

def offline():
    """Installed or not, the game opens with no connection once it has been opened
    once; and with a connection, a newer file always wins over the saved copy.
    Its own web server is stopped for the offline part: Chrome's offline switch
    over DevTools cuts the page but not its service worker, so with it this test
    passed even when nothing at all was saved (caught by a deliberate fault)."""
    probe = os.path.join(OUT, "probe.txt")
    port = free_port()
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", REPO],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    atexit.register(server.kill)
    home = f"http://127.0.0.1:{port}/index.html"
    time.sleep(0.6)
    try:
        with Chrome(390, 844, mobile=True) as c:
            c.goto(home, settle=0.6)
            c.eval("localStorage.setItem('rankup:rankup:favsAsked', 'true'); return 1")  # Round 29: the first pick (final.py round29) is done
            c.goto(home, settle=0.6); wait_ready(c)
            c.eval("return navigator.serviceWorker.ready.then(() => 1)")
            c.goto(home, settle=0.8); wait_ready(c)
            check(c.eval("return !!navigator.serviceWorker.controller"), "the offline copy is in place after the first visit")
            open(probe, "w").write("first")
            a = c.eval("return fetch('test/out/probe.txt', {cache: 'no-store'}).then(r => r.text())")
            open(probe, "w").write("second")
            b = c.eval("return fetch('test/out/probe.txt', {cache: 'no-store'}).then(r => r.text())")
            check((a, b) == ("first", "second"), f"with a connection, a changed file is fetched fresh, never the saved copy ({a}, {b})")
            server.kill(); server.wait()
            check(c.eval(f"return fetch('http://127.0.0.1:{port}/README.md?x=' + Date.now()).then(() => 'reached', () => 'refused')") == "refused", "the server is really gone")
            c.goto("about:blank", settle=0.2)
            c.goto(home, settle=1.2)
            check(c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : 'no game'") in ("home", "loading") and wait_ready(c) == "home", "with no connection the game still opens")
            to_catalog(c)
            check(len(c.eval(CARDS_JS)) == len(SHOWN), "every category shown here is there offline")
            start(c, "followers"); n0 = len(state(c)["line"]); place_right(c)
            check(n0 >= 1 and len(state(c)["line"]) == n0 + 1, "and a game plays offline")
            c.goto(f"http://127.0.0.1:{port}/?c=x", settle=1.2)
            check(c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : 'no game'") == "home", "a link with something after the address opens offline too")
    finally:
        server.kill()
        try: os.remove(probe)
        except OSError: pass

def phone_levels():
    """Round 29 D3, the climb (his pick "The climb definitely"; levels chosen per game are retired): every Rank game starts at
    Easy and climbs, Medium after 8 right and Hard after 16, the page's colour moving with it and the stage's name stamped
    on as it changes; each stage deals the cards it should (this phone is in India: India's ratings)."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        check(not c.eval("return !!document.querySelector('.ru-pslvl, .ru-lvl, .ru-minilevels')"), "no difficulty to choose anywhere on Play")
        start(c, "speed")
        check(c.eval("return document.querySelectorAll('.ru-ct .ru-heart').length") == 3 and level_now(c) == "easy", f"a game starts at Easy with 3 hearts ({level_now(c)})")
        c.eval("window.__stamps = []; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('ru-stagestamp')) window.__stamps.push(n.dataset.stage); }).observe(document.querySelector('.ru'), { childList: true }); return 1")
        met, colours = {}, {}
        for _ in range(20):
            st = state(c)
            if not st["hand"] or st["over"]: break
            lv = level_now(c)
            met.setdefault(lv, []).append(KNOWN[st["hand"]])
            colours[lv] = c.eval("return getComputedStyle(document.querySelector('.ru-game')).backgroundColor")
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
            if lv == "hard": break
        stamps = c.eval("return window.__stamps")
        check(list(met) == ["easy", "normal", "hard"] and len(met["easy"]) == 8 and len(met["normal"]) == 8, f"it climbs: 8 at Easy, 8 at Medium, then Hard {[(k, len(v)) for k, v in met.items()]}")
        check(stamps == ["normal", "hard"], f"each new stage stamps its name on as it comes {stamps}")
        check(len(set(colours.values())) == 3, f"the game's colour moves with the stage (teal, purple, crimson) {colours}")
        for lv, most in (("easy", 1), ("normal", 2), ("hard", 3)):
            check(max(met.get(lv) or [9]) <= most, f"{lv} deals nothing less familiar than its rating {met.get(lv)}")
        shot(c, "phone-hard.png")
        # (Round 29 D3: "the daily deals Medium's cards even when Hard was chosen" is retired with the choice; today's game
        # climbs by cards placed, the same for everyone: daily checks it deals alike.)

FIT_JS = """
  const out = { overV: [], overL: [], smallest: 99, total: 0 };
  return fetch('dist/decks.json').then(r => r.json()).then(all => {
    const E = window.RankUpEngine, R = window.RankUp;
    // Round 29 D2c: a card in the Card Table's column: its band holds the name (two lines at most) and the number.
    const v = document.querySelector('.ru-ctcol .ru-ctcard .val'), l = document.querySelector('.ru-ctcol .ru-ctcard .nm');
    for (const d of all.decks) {
      const sorted = d.cards.slice().sort((a, b) => a.value - b.value);
      sorted.forEach((c, i) => {
        out.total++;
        const f = E.format(c.value, d.format);
        v.style.fontSize = ''; v.textContent = f; R.fitText(v, 15);
        out.smallest = Math.min(out.smallest, parseFloat(getComputedStyle(v).fontSize));
        if (v.scrollWidth > v.clientWidth + 0.5) out.overV.push(d.id + ': ' + f);
        l.textContent = c.label;
        if (l.scrollHeight > l.clientHeight + 1) out.overL.push(d.id + ': ' + c.label);
      });
    }
    return out;
  });
"""

def fits():
    """Every number and name in every deck, measured on the real tile at each screen size."""
    for name, w, h, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h, mobile=mob) as c:
            fresh(c); start(c, "followers"); time.sleep(0.5)
            r = c.eval(FIT_JS)
            print(f"  {name}: {r['total']} cards, smallest number {r['smallest']} px, names over two lines: {len(r['overL'])}")
            check(r["total"] > 1000, f"{name}: measured every card ({r['total']})")
            check(not r["overV"], f"{name}: no number is cut off {r['overV'][:6]}")
            limit = {"phone 390": 0, "phone 320": 0, "desktop 1280": 0}[name]
            check(len(r["overL"]) <= limit, f"{name}: no name runs past two lines {r['overL'][:12]}")

def phone_variety():
    """Two games in a row don't repeat tiles."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "calories")
        seen = set()
        for _ in range(6):
            st = state(c)
            seen.update(t["id"] for t in st["line"]); seen.add(st["hand"])
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        st = state(c); seen.update(t["id"] for t in st["line"]); seen.add(st["hand"])
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        start(c, "calories")
        again = []
        for _ in range(6):
            st = state(c)
            again += [t["id"] for t in st["line"] if t["id"] in seen] + ([st["hand"]] if st["hand"] in seen else [])
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        check(len(seen) >= 7, f"the first game dealt tiles ({len(seen)})")
        check(not again, f"the next game of that category repeats no tile from the last one {again[:5]}")

HEADER_JS = """
  const R = e => e.getBoundingClientRect(), vis = e => !!e && R(e).width > 0;
  const brand = document.querySelector('.ru-hometop .ru-brand'), p = document.querySelector('.ru-streakpill');
  // On a computer the logo is at the top of the menu down the left; the page's own top row has the flag and the streak.
  if (!vis(brand)) return { oneRow: true, clear: true, fits: vis(p) && R(p).right <= innerWidth - 4, rail: vis(document.querySelector('.ru-railbrand')) };
  const a = R(brand), b = R(p);
  return { oneRow: Math.abs((a.top + a.bottom) - (b.top + b.bottom)) < 12, clear: a.right <= b.left + 0.5, fits: b.right <= innerWidth - 4 };
"""
BAR_JS = """
  const bar = document.querySelector('.ru-bar'), kids = [...bar.children].filter(k => getComputedStyle(k).display !== 'none').map(k => k.getBoundingClientRect());
  // Round 28: on a phone the hearts and the run have their own line under the name; the name's line is one row.
  const first = [...bar.children].filter(k => getComputedStyle(k).display !== 'none' && !k.matches('.ru-hearts, .ru-streak')).map(k => k.getBoundingClientRect());
  const row = first.every(k => Math.abs((k.top + k.bottom) - (first[0].top + first[0].bottom)) < 8);
  const clash = kids.some((k, i) => kids.slice(i + 1).some(o => k.left < o.right - 1 && o.left < k.right - 1 && k.top < o.bottom - 1 && o.top < k.bottom - 1));
  return { row, clash, fits: bar.scrollWidth <= bar.clientWidth + 1 && kids.every(k => k.right <= innerWidth), height: bar.getBoundingClientRect().height };
"""

def header():
    """The headers stay tidy at every screen size, in the words we use."""
    for name, w, h_, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h_, mobile=mob) as c:
            if mob: touch_on(c)
            fresh(c)
            r = c.eval(HEADER_JS)
            check(r["oneRow"] and r["clear"] and r["fits"] and r.get("rail", True), f"{name}: the logo and the streak share one clear row (on a computer the logo heads the menu) {r}")
            # (Round 29 D3: the difficulty buttons went with the levels.)
            shot(c, "menu-" + name.replace(" ", "-") + ".png"); contrast(c, name + " home")
            text = c.eval("return document.querySelector('.ru').innerText")
            check("Normal" not in text, f"{name}: the word Normal is gone from the home page")
            # The longest name in the game, in the game's one header row.
            start(c, "followers")
            b = c.eval(BAR_JS)
            check(b["fits"] and not b["clash"], f"{name}: the game's header fits with the longest category name {b}")
            if mob: check(b["row"] and b["height"] <= 84, f"{name}: the game's header: the name in one row, the hearts and the run under it {b}")

def truth_of(c):
    st = state(c)
    vals = [VALUE[t_["id"]] for t_ in st["line"]]
    return sum(1 for v in vals if v < VALUE[st["hand"]]), len(vals), st

def wait_moved(c, hand, timeout=5):
    """After a move: the next card is in hand (or the game is over), and the game is ready again."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = state(c)
        if st["over"] or (st["hand"] != hand and st["state"] != "busy"): break
        time.sleep(0.05)
    wait_ready(c)

def place_right(c):
    j, _, st = truth_of(c)
    do_move(c, "tap", j); wait_moved(c, st["hand"]); time.sleep(0.1)

def place_wrong(c):
    j, n, st = truth_of(c)
    do_move(c, "tap", 0 if j else n); wait_moved(c, st["hand"]); time.sleep(0.1)

def wait_line(c, n, timeout=6):
    """A new game's deal has finished: its own path of n tiles and a hand (under load the last game's can linger a moment)."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = state(c)
        if st["state"] == "ready" and len(st["line"]) == n and st["hand"]: return st
        time.sleep(0.08)
    return state(c)

def tap_at(c, selector):
    home_first(c, selector)
    x, y = center(c, selector); click(c, x, y); time.sleep(0.15)

def stars_of(c):
    return c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:stars') || '0')")

def phone_learning():
    """The reveal line, the notebook, practice, and missed tiles coming back."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "followers")  # Round 25: every Price tile has a fact now; Box office keeps tiles without one
        # A card's fact (11 Nov 2026: no "too high", no "3 times the price of"; no fact, no box). Round 29 D2c: it sits
        # under the column, never over the cards, with the card's number and name.
        seen = {"fact": False, "none": False}
        FACT_JS = "const b = document.querySelector('.ru-ctfact'); return b && b.classList.contains('on') ? (b.querySelector('span') || b).textContent : null"
        for _ in range(24):
            hand = state(c)["hand"]; place_right(c)
            text = c.eval(FACT_JS)
            if FACT.get(hand) and not seen["fact"]:
                seen["fact"] = True
                label = c.eval("const e = document.querySelector(" + json.dumps('.ru-ctcol .ru-ctcard[data-id="' + hand + '"] .nm') + "); return e ? e.textContent : ''")
                check(text == label + ": " + FACT[hand], f"a card with a fact: the box under the column says its name and just that fact ({text!r})")
                contrast(c, "fact under the column"); shot(c, "phone-fact.png")
                clear = c.eval("""const r = document.querySelector('.ru-ctfact').getBoundingClientRect(), col = document.querySelector('.ru-ctcol').getBoundingClientRect(), h = document.querySelector('.ru-cthandcard').getBoundingClientRect();
                  return r.top >= col.bottom - 1 && r.bottom <= h.top + 1""")
                check(clear, "the fact never stands between a finger and the column or the hand: it sits between them")
                hx, hy = hand_center(c)
                c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}]); time.sleep(0.03)
                c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": hy - 20}]); time.sleep(0.1)
                check(c.eval(FACT_JS) is None, "the fact goes when you pick up the next card")
                c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": hy + 4}]); time.sleep(0.1)
                c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.4)
            elif not FACT.get(hand) and not seen["none"]:
                seen["none"] = True
                check(text is None, f"a card with no fact: no box ({text!r})")
            if seen["fact"] and seen["none"]: break
        if all(FACT.get(cid) for cid in FACT): seen["none"] = True  # Round 27: every tile has a fact (C4)
        check(seen["fact"] and seen["none"], f"placed a card with a fact and one without (while one exists) {seen}")
        c.goto(BASE, settle=0.3); wait_ready(c)
        # Miss one: it goes in the notebook, and the home page says so.
        fresh(c); start(c, "followers")
        for _ in range(2): place_right(c)
        keys = "return Object.keys(JSON.parse(localStorage.getItem('rankup:rankup:notes') || '{}'))"
        was = set(c.eval(keys) or [])
        st = state(c); place_wrong(c)
        # Round 28: the missed tile is the one the game wrote down (read from the screen mid-deal, the next tile could be
        # arriving, which made this check flaky): the note this wrong move added.
        notes = c.eval(keys) or []
        new_ = [k for k in notes if k not in was]
        check(not was, f"the two right moves before it left nothing to practise {sorted(was)}")
        missed = new_[0] if len(new_) == 1 else st["hand"]
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(c.eval("return (document.querySelector('.ru-note-count')||{}).textContent") == "1", "the History tab shows one tile to practise")
        tap(c, "[data-tab=learned]"); tap(c, "[data-ntab=practise]")
        check(c.eval("return document.querySelector('.ru').dataset.state") == "notes", "the notebook opens")
        row = c.eval(f"return (document.querySelector('[data-note=\\\"{missed}\\\"]')||{{}}).textContent || ''")
        check(row and "You put it" not in row, f"the notebook lists the missed tile, without how you placed it ({row!r})")
        no_sideways(c, "notebook"); contrast(c, "notebook"); shot(c, "phone-notebook.png")
        c.eval("document.querySelector('.ru-ptile').click(); return 1"); time.sleep(0.2)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "a notebook tile opens its details")
        key(c, "Escape"); time.sleep(0.1)
        # Practise it: one tile, right, and it moves to Got it.
        tap_at(c, "[data-practise]"); wait_ready(c)
        st = wait_line(c, 1)  # a practice game: one tile on the path, the missed one in hand
        check(st["hand"] == missed, f"practice deals the missed tile ({st['hand']} vs {missed})")
        check(not c.eval("return !!document.querySelector('.ru-tools')"), "no stars in practice")
        place_right(c); time.sleep(0.9)
        check(c.eval("return document.querySelector('#ru-end-title').textContent") == "1 of 1", "practice ends with a score")
        shot(c, "phone-practice-end.png")
        tap_at(c, "[data-act=notebook-back]")
        tabs = c.eval("return [...document.querySelectorAll('.ru-ntabs button')].map(b => b.textContent)")
        # Round 27 (B17): right once, it stays to come back in three days; right twice, it leaves To practise.
        check(tabs == ["Games", "To practise (1)"], f"right once, the tile stays in To practise {tabs}")
        tap(c, "[data-ntab=practise]"); tap_at(c, "[data-practise]"); wait_ready(c); wait_line(c, 1); place_right(c); time.sleep(0.9)
        tap_at(c, "[data-act=notebook-back]")
        tabs = c.eval("return [...document.querySelectorAll('.ru-ntabs button')].map(b => b.textContent)")
        check(tabs == ["Games", "To practise (0)"], f"right twice, it leaves To practise {tabs}")
        tap(c, "[data-tab=play]")
        check(not c.eval("return !!document.querySelector('.ru-note-count')"), "nothing left to practise on the home page")
        # A missed tile comes back a couple of games later, with a tag.
        c.eval(f"""localStorage.setItem('rankup:rankup:notes', JSON.stringify({{{json.dumps(missed)}: {{d:'followers', m:1, at:0, ok:false, w:''}}}}));
          localStorage.setItem('rankup:rankup:plays:followers', '4'); return 1""")
        c.goto(BASE, settle=0.4); wait_ready(c)
        # It comes back by chance (about one deal in three); on the Card Table one game can miss it now and then, so up to
        # three games.
        tagged, games = False, 0
        while not tagged and games < 3:
            games += 1; start(c, "followers"); seen_it = False
            for _ in range(25):
                st = state(c)
                if not st["hand"] or st["over"]: break
                if st["hand"] == missed:
                    seen_it = True
                    tagged = c.eval("return !!document.querySelector('.ru-cthandcard .ru-tag')")
                    shot(c, "phone-missed-tag.png")
                    break
                place_right(c)
            if seen_it: break
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(tagged, f"a missed tile comes back a few games later, tagged ({games} game(s))")

def phone_stars():
    """Stars were removed (his pick, 8 Nov 2026): 5 in a row is still celebrated, nothing to spend."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "weight")
        for _ in range(5): place_right(c)
        check(stars_of(c) == 0 and not c.eval("return !!document.querySelector('.ru-tools, .ru-tool, .ru-stars')"), "5 in a row earns no star and shows no star buttons")
        no_sideways(c, "game after 5 in a row"); contrast(c, "game after 5 in a row"); shot(c, "phone-stars.png")
        b = c.eval(BAR_JS); check(b["fits"] and not b["clash"], f"the header fits {b}")

def share_text(c):
    """What Share hands the phone's share sheet. The sheet opens once the share picture is drawn,
    so wait for it (up to 3 s) instead of a fixed pause."""
    c.eval("""window.__shared = null; navigator.canShare = () => false; navigator.share = async (d) => { window.__shared = d.text; };
      document.querySelector('[data-act=share]').click(); return 1""")
    for _ in range(30):
        got = c.eval("return window.__shared")
        if got: return got
        time.sleep(0.1)
    return ""

def phone_challenge():
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "calories")
        played = [t["id"] for t in state(c)["line"]]  # Round 29 A1: the climb starts with two cards
        opening = played[:]
        for _ in range(4):
            played.append(state(c)["hand"]); place_right(c)
        for _ in range(3):
            st = state(c)
            if st["over"] or not st["hand"]: break
            played.append(st["hand"]); place_wrong(c)
        time.sleep(0.9)
        check(c.eval("return document.querySelector('[data-act=share]').textContent") == "Challenge", "a normal game offers a challenge")
        text = share_text(c)
        link = text.split()[-1]
        check("?c=" in link and len(link) < 400, f"the link is short enough to send ({len(link)} characters)")
        # Now the friend: nothing in common but the link.
        c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen','true'); localStorage.setItem('rankup:rankup:stars','3'); localStorage.setItem('rankup:rankup:favsAsked','true'); return 1")  # (the first pick is round29's subject in final.py)
        c.goto(link, settle=0.5); t0 = time.time()
        while time.time() - t0 < 6 and not c.eval("return !!document.querySelector('[data-act=accept]')"): time.sleep(0.1)
        title = c.eval("return (document.querySelector('#ru-chal-title')||{}).textContent || ''")
        check(title == "Can you beat 4?", f"the friend sees the score to beat ({title!r})")
        check("?c=" not in c.eval("return location.href"), "the link is tidied from the address, so a reload doesn't restart it")
        contrast(c, "challenge card"); shot(c, "phone-challenge.png")
        tap_at(c, "[data-act=accept]"); wait_ready(c); time.sleep(0.6)  # the two opening cards glide into place
        st = state(c)
        check([t["id"] for t in st["line"]] == opening, f"the friend starts from the same cards {[t['id'] for t in st['line']]} {opening}")
        check(not c.eval("return !!document.querySelector('.ru-tools')"), "no stars in a challenge, even with stars saved")
        got = [t["id"] for t in st["line"]]
        for _ in range(len(played) - len(got)):
            got.append(state(c)["hand"]); place_right(c)
        check(got == played, f"the friend gets the same tiles in the same order")
        for _ in range(3):
            st = state(c)
            if st["over"] or not st["hand"]: break
            place_wrong(c)
        time.sleep(0.9)
        sub = c.eval("return document.querySelector('.ru-end-sub').textContent")
        check("You beat your friend's 4" in sub, f"the end says who won ({sub!r})")
        check(c.eval("return document.querySelector('[data-act=share]').textContent") == "Send it back", "the friend can send it back (Round 29 D5a: was Challenge back)")
        back = share_text(c)
        check("?c=" in back and back != text, "challenging back makes a new link")
        shot(c, "phone-challenge-end.png")
        check(not c.eval("return localStorage.getItem('rankup:rankup:best:climb:calories') || localStorage.getItem('rankup:rankup:best:normal:calories')"), "a friend's tiles earn no medal")
        # A broken or stale link never breaks the game.
        for bad in ("nonsense", "WzYsIm5vcm1hbCIsW1sicHJpY2UiLDk5OSwiMy4xNiJdXV0"):
            c.goto(BASE + "?c=" + bad, settle=0.8); wait_ready(c)
            check(c.eval("return document.querySelector('.ru').dataset.state") == "home" and not c.eval("return !!document.querySelector('[data-act=accept]')"), f"a bad link just opens the game ({bad[:12]})")
        c.goto(link, settle=0.5); t0 = time.time()
        while time.time() - t0 < 6 and not c.eval("return !!document.querySelector('[data-act=decline]')"): time.sleep(0.1)
        tap_at(c, "[data-act=decline]")
        check(c.eval("return !document.querySelector('.ru-stopcard') && document.querySelector('.ru').dataset.state === 'home'"), "Not now leaves you at home")

def phone_tour():
    with phone_c() as c:
        touch_on(c); fresh(c)
        # Round 29 D1: no sheet; with Rank chosen, a mix of every topic starts the World Tour.
        to_catalog(c)
        check(c.eval("return document.querySelector('[data-act=mix]').textContent.trim()") == "Mix of every topic", "All topics offers a mix of every topic")
        c.eval(chip_js("classic") + " return 1"); time.sleep(0.2)
        tap_at(c, "[data-act=mix]"); wait_ready(c)
        check(c.eval("return !!document.querySelector('.ru-stopcard')"), "the tour opens with its first stop")
        contrast(c, "first stop"); no_sideways(c, "first stop"); shot(c, "phone-tour-stop.png")
        names, orders, right = [], [], 0
        missed_once = False
        for stop in range(8):
            names.append(c.eval("return document.querySelector('.ru-title').textContent"))
            stop_title = c.eval("return document.querySelector('#ru-stop-title').textContent")
            check(names[-1] in stop_title, f"stop {stop + 1} names its category ({stop_title!r})")
            hearts_in = state(c)["hearts"]
            if stop == 2: heal_expected = hearts_in
            tap_at(c, "[data-act=go]")
            check(not c.eval("return !!document.querySelector('.ru-stopcard')"), f"stop {stop + 1}: the button starts it")
            n = 0
            while True:
                st = state(c)
                if not st["hand"] or c.eval("return !!document.querySelector('[data-act=go]') || !!document.querySelector('.ru-panel')"): break
                if stop == 1 and n == 0: place_wrong(c)
                else: place_right(c)
                n += 1
                time.sleep(0.5 if n == 5 else 0)
                if n > 6: break
            check(n == 5, f"stop {stop + 1} is 5 tiles ({n})")
            time.sleep(0.5)
            if stop == 1:
                check(state(c)["hearts"] == 2, f"hearts carry to the next stop ({state(c)['hearts']})")
            if stop == 2:
                check(state(c)["hearts"] == 3, f"a clean stop wins a heart back ({state(c)['hearts']})")
                words = c.eval("return (document.querySelector('.ru-stopcard p')||{}).textContent || ''")
                check("heart back" in words, f"and it says so ({words!r})")
        time.sleep(0.8)
        check(len(set(names)) == 8, f"8 different categories {names}")
        groups = set()
        check(c.eval("return !!document.querySelector('.ru-panel')"), "the tour ends with the panel")
        title = c.eval("return document.querySelector('#ru-end-title').textContent")
        sub = c.eval("return document.querySelector('.ru-end-sub').textContent")
        check(title == "39 right" and "finished the tour" in sub, f"the end counts every tile ({title!r}, {sub!r})")
        check(c.eval("return document.querySelector('.ru-end-art').dataset.art") == "trophy", "finishing the tour earns the trophy")
        contrast(c, "tour end"); shot(c, "phone-tour-end.png")
        text = share_text(c); link = text.split()[-1]
        check("World Tour" in text and "?c=" in link, f"a tour can be shared as a challenge ({len(link)} characters)")
        tap_at(c, "[data-act=home]")
        t0 = time.time() # a busy machine can take longer than a tap's pause to draw the home
        while time.time() - t0 < 5 and not c.eval("return !!document.querySelector('[data-tab=you]')"): time.sleep(0.05)
        tap_at(c, "[data-tab=you]")
        best = c.eval("return [...document.querySelectorAll('.ru-bests .row')].map(r => r.textContent)")
        names_ = c.eval("return [...document.querySelectorAll('.ru-bests .row .nm b')].map(b => b.textContent)")
        check(names_ == ["Rush \u00b7 \u221e s", "Rush \u00b7 60 s", "Quiz", "Rank"], f"You shows a best for every way to play (Round 29 D2: three ways, Rush with each clock), no World Tour ({names_!r})")
        tap_at(c, "[data-tab=play]")
        # A friend takes on the same tour.
        c.goto(link, settle=0.5); t0 = time.time()
        while time.time() - t0 < 6 and not c.eval("return !!document.querySelector('[data-act=accept]')"): time.sleep(0.1)
        check("World Tour" in c.eval("return document.querySelector('.ru-stopcard p').textContent"), "the friend sees it's a tour")
        tap_at(c, "[data-act=accept]"); wait_ready(c)
        check(c.eval("return document.querySelector('.ru-title').textContent") == names[0], "the friend's tour starts at the same stop")

def phone_320():
    with Chrome(320, 640, mobile=True) as c:
        touch_on(c); fresh(c)
        no_sideways(c, "320 home"); contrast(c, "320 home"); shot(c, "phone320-home.png")
        play(c, "stadiums", "tap", 8, "320", random.Random(12))
        no_sideways(c, "320 game"); contrast(c, "320 game"); shot(c, "phone320-game.png")

def desktop_drag():
    with Chrome(1280, 800) as c:
        fresh(c)
        no_sideways(c, "desktop home"); contrast(c, "desktop home"); shot(c, "desktop-home.png")
        play_on_screen(c, "desktop home")
        play(c, "followers", "drag", 8 if QUICK else 16, "desktop", random.Random(11))
        shot(c, "desktop-game.png"); contrast(c, "desktop game"); no_sideways(c, "desktop game")

def never_stuck():
    """A lifted card never stays held with no button or finger on it (his report, 7 Nov 2026: the tile stuck to the cursor
    and the game froze). The release can reach the page anywhere or not at all; the window can lose focus; the page can
    be hidden. On the Card Table (Round 29 D2c) as on the road: a release over the column places the card in the slot that
    is open; losing focus, a hidden page, a cancelled touch or a release outside the window puts it back in the hand. (The
    road's "a tile whose edge is over the path" geometry is retired with the road.)"""
    LINE = "return document.querySelectorAll('.ru-ctcol .ru-ctcard').length"
    HELD = "return !!document.querySelector('.ru-ctfly') || (!!document.querySelector('.ru-cthandcard.held') && document.querySelector('.ru').dataset.state === 'ready')"
    def col_mid(c):
        b = c.eval("const r=document.querySelector('.ru-ctcol').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]")
        return b, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    def lift_to(c, tx, ty):
        steady_hand(c)
        hx, hy = hand_center(c)
        mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
        for i in range(1, 11): mouse(c, "mouseMoved", hx + (tx - hx) * i / 10, hy + (ty - hy) * i / 10); time.sleep(0.016)
        time.sleep(0.3)
        return hx, hy
    def ensure(c):
        """A game with a card in hand (three wrong drops end a game)."""
        if state(c)["over"] or not state(c)["hand"]:
            c.eval("const a=document.querySelector('[data-act=again]'); if (a) a.click(); return 1"); wait_ready(c)
        settle_hand(c)
        return col_mid(c)
    def settled(c, before, placed, what):
        wait_ready(c); time.sleep(0.6)
        n = c.eval(LINE)
        check(not c.eval(HELD), f"{what}: nothing is left held")
        check(n == before + (1 if placed else 0), f"{what}: the card {'lands' if placed else 'goes back'} ({before} -> {n} cards)")
    for w, h in ((1000, 570), (1280, 800)):
        with Chrome(w, h) as c:
            fresh(c); start(c, "followers")
            b, mx, my = ensure(c)
            # 1. The page loses hold of the pointer mid-drag; the button comes up over the column.
            n = c.eval(LINE); lift_to(c, mx, my)
            check(c.eval(SLOT_JS) is not None, f"{w}: over the column, a slot is open")
            c.eval("document.querySelector('.ru-cthand').releasePointerCapture(1); return 1")
            mouse(c, "mouseReleased", mx, my, 0)
            # (The Card Table puts the card back when the page loses the pointer; the road placed it. Either way nothing sticks.)
            settled(c, n, False, f"{w}: release after the page lost hold of the pointer")
            # 2. The release never arrives: the next thing is a move with no button down.
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, mx, my)
            c.eval(f"""document.querySelector('.ru-cthand').dispatchEvent(new PointerEvent('pointermove', {{pointerId: 1, pointerType: 'mouse', isPrimary: true,
              buttons: 0, clientX: {mx}, clientY: {my}, bubbles: true}})); return 1""")
            settled(c, n, True, f"{w}: a move with the button already up drops the card")
            mouse(c, "mouseReleased", mx, my, 0); time.sleep(0.2)
            # 3. The window loses focus mid-drag (another app, a screenshot, a call).
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, mx, my)
            c.eval("window.dispatchEvent(new Event('blur')); return 1")
            settled(c, n, False, f"{w}: the window losing focus mid-drag")
            mouse(c, "mouseReleased", mx, my, 0); time.sleep(0.3)
            check(c.eval(LINE) == n and not c.eval(HELD), f"{w}: the button coming up later changes nothing")
            # 4. Let go beyond the right edge of the window: nothing stays held. (The Card Table goes by height alone, so the
            # card lands in the slot that was open or goes back to the hand; Chrome has delivered either.)
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, w + 40, my)
            mouse(c, "mouseReleased", w + 40, my, 0)
            wait_ready(c); time.sleep(0.6)
            check(not c.eval(HELD) and c.eval(LINE) in (n, n + 1), f"{w}: let go off the right edge of the window: nothing is left held ({n} -> {c.eval(LINE)} cards)")
            # 5. And the game still plays normally afterwards.
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
            play(c, "followers", "drag", 3, f"{w} after the stuck checks", random.Random(w))
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "followers")
        # (The window losing focus goes last: on the Card Table it leaves the card held, and what follows would inherit that.)
        def phone_interrupt(what, interrupt):
            settle_hand(c)
            n = c.eval(LINE); hx, hy = hand_center(c)
            c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
            check(seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 4) is not None, f"phone, {what}: the finger reaches a space")
            c.eval(interrupt + "; return 1")
            settled(c, n, False, f"phone, {what} mid-drag")
            c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.3)
            check(c.eval(LINE) == n and not c.eval(HELD), f"phone, {what}: lifting the finger later changes nothing")
        phone_interrupt("the page being hidden", "Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden")
        # A cancelled touch (the phone took the gesture) puts the card back, and the next drag works.
        settle_hand(c)
        n = c.eval(LINE); hx, hy = hand_center(c)
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 4)
        c.send("Input.dispatchTouchEvent", type="touchCancel", touchPoints=[])
        settled(c, n, False, "phone, a cancelled touch")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        play(c, "followers", "touch", 3, "phone after the stuck checks", random.Random(9))
        if state(c)["over"] or not state(c)["hand"]: c.eval("const a=document.querySelector('[data-act=again]'); if (a) a.click(); return 1"); wait_ready(c)
        phone_interrupt("the window losing focus", "window.dispatchEvent(new Event('blur'))")

def desktop_tap_keys():
    with Chrome(1280, 800) as c:
        fresh(c); play(c, "followers", "tap", 5 if QUICK else 10, "desktop", random.Random(13))
        fresh(c); play(c, "elevation", "keys", 5 if QUICK else 10, "desktop", random.Random(14))

def themes():
    with Chrome(390, 844, mobile=True) as c:
        c.send("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
        fresh(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "light", "light by default even when the device asks for dark")
        set_switch(c, "theme")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "dark", "Dark sticks after a reload")
        contrast(c, "home dark"); shot(c, "phone-home-dark.png")
        play(c, "followers", "tap", 6, "dark", random.Random(3))
        contrast(c, "game dark"); shot(c, "phone-game-dark.png")
        if state(c)["over"]: c.eval("document.querySelector('[data-act=again]').click(); return 1"); wait_ready(c); time.sleep(0.4)
        c.eval("document.querySelector('.ru-ctcol .ru-ctcard').click(); return 1"); c.sleep(0.3); contrast(c, "details dark"); key(c, "Escape")

def reduced():
    with Chrome(390, 844, mobile=True, reduced_motion=True) as c:
        fresh(c)
        check(c.eval("return document.querySelector('.ru').dataset.motion") == "reduce", "reduce motion is noticed")
        tap(c, "[data-act=settings]")
        check(c.eval("return document.querySelector('[data-act=motion]').getAttribute('aria-checked')") == "true", "Settings shows Less motion on, as the device asked")
        tap(c, "[data-act=back]")
        t0 = time.time()
        n = play(c, "weight", "tap", 10, "reduced", random.Random(5))
        check((time.time() - t0) / n < 2.0, f"reduce motion moves are quick ({(time.time() - t0) / n:.2f} s each)")

def daily():
    """Today's game (Round 29 D4: one game for everyone, Rank, one tap from Play): the same category and the same cards for
    everyone, whatever they answer; left midway it carries on; once played, Play's card shows the score and Share."""
    seqs = []
    for strategy in ("right", "random", "wrong-first"):
        rng = random.Random(len(strategy))
        with Chrome(390, 844, mobile=True) as c:
            fresh(c)
            if strategy == "wrong-first":
                # This player has 'seen' every card: the daily must not care.
                c.eval("""return fetch('dist/decks.json').then(r => r.json()).then(all => { for (const d of all.decks)
                  localStorage.setItem('rankup:rankup:seen:' + d.id + ':normal', JSON.stringify(d.cards.map(x => x.id))); return 1; })""")
            deck = c.eval("return document.querySelector('.ru-today2 .nm').textContent")
            to_home(c); c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c); c.eval(WATCH_JS)
            seq = [t["id"] for t in state(c)["line"]]
            length = int(re.sub(r"\D", " ", c.eval("return document.querySelector('.ru-ct .ru-streak').textContent")).split()[-1])
            k = 0
            if strategy == "random":
                # Leave after three moves: it picks up where it was, so it can't be restarted knowing the answers.
                # One random move, then two right ones: three random moves can all be wrong on some day's puzzle.
                for i in range(3):
                    st = state(c); seq.append(st["hand"])
                    vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
                    do_move(c, "tap", rng.randint(0, len(st["line"])) if i == 0 else truth); wait_ready(c); k += 1
                before = state(c)
                c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
                btn = c.eval("return document.querySelector('[data-play=daily]').textContent")
                check(btn == "Continue", f"a daily left midway says Continue ({btn!r})")
                to_home(c); c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c)
                after = state(c)
                check([t_["id"] for t_ in after["line"]] == [t_["id"] for t_ in before["line"]] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"], "coming back to the daily: same cards, same next card, same hearts")
            while True:
                st = state(c)
                if st["over"] or not st["hand"]: break
                seq.append(st["hand"])
                vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
                if strategy == "right": j = truth
                elif strategy == "wrong-first" and k < 2: j = 0 if truth else len(vals)
                else: j = rng.randint(0, len(vals))
                do_move(c, "tap", j); wait_ready(c); k += 1
            seqs.append((strategy, deck, seq))
            if strategy == "right":
                check(k == length and length in (8, 10), f"a perfect daily is {length} placements ({k}; ten from 28 Nov 2026)")
                check("%d of %d" % (length, length) in c.eval("return document.querySelector('#ru-end-title').textContent"), f"a perfect daily scores {length} of {length}")
                c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
                # Round 29 D4: once played, the card shows the score and Share (his "Play it again" of 11 Nov is retired: one
                # game for everyone, no replay from the card).
                check(not c.eval("return !!document.querySelector('[data-play=daily]')") and c.eval("return !!document.querySelector('[data-act=daily-share]')"), "done for today: no Play, and Share")
                check(c.eval("return document.querySelector('.ru-today2 .sc').textContent") == "%d of %d" % (length, length), "  and the card shows the score")
                shot(c, "phone-home-daily-done.png")
                # The busiest top of the home: today done and a game left midway, under Safari's bars: Continue and
                # today's Share both show on the first screen.
                start(c, "speed"); place_right(c)
                c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c); to_home(c)
                c.resize(390, 664, mobile=True); time.sleep(0.3)
                top = c.eval("const bar = document.querySelector('.ru-tabs').getBoundingClientRect().top; return [Math.round(document.querySelector('[data-act=carry]').getBoundingClientRect().bottom), Math.round(document.querySelector('[data-act=daily-share]').getBoundingClientRect().bottom), Math.round(bar)]")
                check(c.eval("return !!document.querySelector('.ru-carry')") and max(top[:2]) <= top[2], f"with today done and a game to carry on, Continue and Share show at 390 by 664 {top}")
                shot(c, "phone-home-tallest-664.png")
    decks = {d for _, d, _ in seqs}
    check(len(decks) == 1, f"everyone gets the same daily category {decks}")
    shortest = min(len(s) for _, _, s in seqs)
    check(all(s[:shortest] == seqs[0][2][:shortest] for _, _, s in seqs), "everyone gets the same daily cards, whatever they answer")

def worlds():
    """The colours. His ruling of 11 Nov 2026 (Easy teal, Medium purple, Hard crimson) holds within a game since Round 29
    (D3, the climb): every page is white in light and one dark in dark; a game starts at Easy's colour and moves on as it
    climbs (phone_levels); the phone's top bar matches the page; every category has its own look."""
    page_colour = "return getComputedStyle(document.querySelector('.ru')).getPropertyValue('--ru-page').trim()"
    def set_theme(c, theme="light"):
        # Round 27: pictures are on for everyone, and with a photo each card wears its own photo's colour (his STOP 2 pick).
        # These rules are about the drawings, which still show without a photo or with Pictures off: so, Pictures off.
        c.eval(f"""localStorage.setItem('rankup:rankup:theme', JSON.stringify('{theme}')); localStorage.setItem('rankup:rankup:pics', 'false'); location.reload(); return 1""")
        time.sleep(0.5)
        t0 = time.time()
        while time.time() - t0 < 8 and c.eval("const r=document.querySelector('.ru'); return r && r.dataset.state") != "home": time.sleep(0.1)
    with phone_c() as c:
        touch_on(c); fresh(c)
        seen = {}
        for theme in ("light", "dark"):
            set_theme(c, theme); what = theme
            home_bg = c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor")
            # 13 Dec 2026 (his pick, full colour): in light, Play is the way's own colour (Rush teal by default); the other
            # tabs stay white. Past the page's edges and the phone's top bar follow whichever page is showing.
            check(home_bg == ("rgb(12, 132, 120)" if theme == "light" else "rgb(16, 16, 18)"), f"{what}: the home is {'the way colour' if theme == 'light' else 'dark'} ({home_bg})")
            check(c.eval("return getComputedStyle(document.documentElement).backgroundColor") == home_bg, f"{what}: the page past the edges matches the home")
            check(c.eval("return document.querySelector('meta[name=theme-color]').content").lower() in ("#0c8478" if theme == "light" else "", c.eval(page_colour).lower()), f"{what}: the phone's top bar matches the home")
            tab_bg = "rgb(255, 255, 255)" if theme == "light" else home_bg
            no_sideways(c, f"home {what}"); contrast(c, f"home {what}")
            shot(c, f"world-{theme}-home.png")
            for tab in ("learned", "friends", "you"):
                c.eval(f"document.querySelector('.ru-tab[data-tab={tab}]').click(); return 1"); time.sleep(0.2)
                check(c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor") == tab_bg, f"{what}: {tab} is on the page colour ({'white' if theme == 'light' else 'dark'})")
                check(c.eval("return getComputedStyle(document.documentElement).backgroundColor") == tab_bg, f"{what}: past the edges of {tab} too")
                contrast(c, f"{tab} {what}")
            colour = c.eval(page_colour); seen[theme] = colour
            check(c.eval("return document.querySelector('meta[name=theme-color]').content") == colour, f"{what}: the phone's top bar is the page's colour")
            c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.2)
            contrast(c, f"settings {what}")
            c.eval("document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.15)
            start(c, "speed")
            check(c.eval("return document.querySelector('.ru').dataset.world") == "easy", f"{what}: a game starts at Easy's colour (the climb)")
            contrast(c, f"game {what}")
            shot(c, f"world-{theme}-game.png")
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
            start(c, "speed", "rush")
            white = c.eval("return [...document.querySelectorAll('.ru-x-pick')].map(b => getComputedStyle(b).backgroundColor)")
            check(len(set(white)) == 1, f"{what}: the two-card game's two cards alike until you choose {white}")
            contrast(c, f"two-card game {what}")
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
        # Round 27, Big Picture (his pick at STOP 2): one white page and one dark page.
        check(seen.get("light") == "#FFFFFF" and seen.get("dark") and seen["dark"] != "#FFFFFF", f"a white page in light, one dark page in dark {seen}")
        # Every category looks like itself.
        to_catalog(c)
        windows = c.eval("return [...document.querySelectorAll('.ru-regions .ru-ccard .ru-win')].map(w => getComputedStyle(w).backgroundColor)")
        check(len(windows) == len(SHOWN) and len(set(windows)) >= len(SHOWN), f"all {len(SHOWN)} categories shown here have a colour of their own ({len(set(windows))} different)")
        # Round 28's look: a category is a full colour (or photo) tile, each its own colour (above); none touches the next.
        type_text(c, ".ru-search-in", "a")
        gaps = c.eval("""const r = [...document.querySelectorAll('.ru-regions .ru-ccard')].map(b => b.getBoundingClientRect()).filter(x => x.width);
          let touch = 0; for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const a = r[i], b = r[k];
            if (a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2) touch++; } return [touch, r.length]""")
        check(gaps[0] == 0 and gaps[1] > 10, f"each stands apart from the next, so none blends with another ({gaps[0]} touching of {gaps[1]})")
    with Chrome(1280, 860) as c:
        fresh(c)
        set_theme(c, "light")
        contrast(c, "computer home"); no_sideways(c, "computer home")
        shot(c, "world-desktop-home.png")
        start(c, "height")
        contrast(c, "computer game")
        shot(c, "world-desktop-game.png")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)

if __name__ == "__main__":
    t0 = time.time()
    runs = [phone_home_hints, phone_hub, phone_pages, phone_archive, phone_carry, phone_report, phone_learning, phone_stars, phone_challenge, phone_tour, phone_tap, phone_touch, slow_phone, phone_keys, phone_details_end, phone_long_path, phone_round2, phone_levels, phone_variety, header, phone_320, fits,
            desktop_drag, never_stuck, desktop_tap_keys, desktop_home, themes, reduced, daily, offline, worlds]
    only = [a for a in sys.argv[1:] if a != "quick"]
    if only: runs = [r for r in runs if r.__name__ in only or any(r.__name__.startswith(o) for o in only)]
    for run in runs:
        print(run.__name__)
        for attempt in (1, 2):
            mark = len(FAIL)
            try:
                run(); break
            except (ConnectionError, OSError, RuntimeError, WSClosed) as e:
                if isinstance(e, RuntimeError) and str(e).startswith("JS:"):
                    import traceback; traceback.print_exc()
                    check(False, f"{run.__name__}: page error {e}"); break
                # The browser itself went away (another session clearing headless
                # Chrome, say). That says nothing about the game: drop this
                # attempt's results and run it once more.
                del FAIL[mark:]
                print(f"  {run.__name__}: browser lost ({e}); " + ("retrying" if attempt == 1 else "giving up"))
                if attempt == 2: check(False, f"{run.__name__} could not finish: {e}")
            except Exception as e:
                import traceback; traceback.print_exc()
                check(False, f"{run.__name__} crashed: {e}"); break
    print(f"\n{len(PASS)} checks passed, {len(FAIL)} failed, {time.time() - t0:.0f} s. Screenshots in test/out/")
    for f in FAIL[:40]: print("  -", f)
    sys.exit(1 if FAIL else 0)
