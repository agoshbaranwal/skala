#!/usr/bin/env python3
"""Automatic players for RankUp, in headless Chrome over DevTools (no tab anywhere).

They play real games with real input (taps, mouse drags, finger drags, keys),
on a phone and on a desktop, and check every move against the true values in
decks/*.json:

  - the verdict (right / wrong) matches where the tile was actually dropped
  - a wrong tile costs exactly one heart; a right one costs none
  - after every move the path reads in true order, bottom to top, on screen
  - no two tiles overlap; nothing scrolls sideways, even at 320 px
  - light by default even when the device asks for dark; Dark sticks once chosen
  - reduce motion still plays correctly
  - the daily puzzle deals the same tiles whatever the player does
  - end panel, Play again, Home, details card, hints
  - every piece of text passes contrast (4.5:1, or 3:1 for large text)

Run:  python3 test/play.py                 (all of it, about 8 minutes)
      python3 test/play.py phone_touch     (one part; any name below, or a prefix: phone, desktop)
      python3 test/play.py quick           (fewer moves)
Screenshots go to test/out/.

Each part opens its own short-lived browser. Another session's screenshot
harness (Witness's ui-harness/reap) kills every headless Chrome older than a
minute or so; when that happens a part is retried once and the run says so.
"""
import atexit, json, os, random, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome  # noqa: E402
from websocket import WebSocketConnectionClosedException as WSClosed  # noqa: E402

QUICK = "quick" in sys.argv
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

DECKS = {}
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    deck = json.load(open(os.path.join(REPO, "decks", d["file"])))
    DECKS[deck["id"]] = {c["id"]: c["value"] for c in deck["cards"]}
VALUE = {}
for vals in DECKS.values(): VALUE.update(vals)
KNOWN = {}
for d in json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]:
    for c in json.load(open(os.path.join(REPO, "decks", d["file"])))["cards"]:
        KNOWN[c["id"]] = c["known"]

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

STATE_JS = """
  const root = document.querySelector('.ru');
  const tiles = [...root.querySelectorAll('.ru-tile')].sort((a,b) => (+a.dataset.index) - (+b.dataset.index));
  const hand = root.querySelector('.ru-hand');
  return {
    state: root.dataset.state,
    line: tiles.map(t => ({ id: t.dataset.id, wrong: t.dataset.c === 'coral', bottom: parseFloat(t.style.bottom),
                            rect: (r => [r.left, r.top, r.right, r.bottom])(t.getBoundingClientRect()) })),
    hand: hand ? hand.dataset.id : null,
    hearts: root.querySelectorAll('.ru-heart[data-on=true]').length,
    gaps: [...root.querySelectorAll('.ru-gap')].map(g => (r => [r.left, r.top, r.right, r.bottom])(g.getBoundingClientRect())),
    over: !!root.querySelector('.ru-panel')
  };
"""

def state(c): return c.eval(STATE_JS)

def wait_ready(c, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = c.eval("return document.querySelector('.ru').dataset.state")
        if st in ("ready", "over", "home"): return st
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
        if not hints: c.eval("localStorage.setItem('rankup:rankup:hintsSeen','true'); return 1")
        c.goto(url, settle=0.2)
    t0 = time.time()
    while time.time() - t0 < 8 and c.eval("const r=document.querySelector('.ru'); return r && r.dataset.state") != "home":
        time.sleep(0.1)

def start(c, deck):
    ok = c.eval(f"const b = document.querySelector('[data-deck={deck}]'); if (!b) return document.querySelector('.ru').dataset.state + ' / ' + location.href; b.click(); return 'ok'")
    if ok != "ok": raise RuntimeError("JS: no category button for " + deck + " (" + str(ok) + ")")
    wait_ready(c)

def scroll_space(c, j):
    # Let the game's own smooth scroll (after the last move) finish first,
    # then bring the space to the middle, then wait for it to stay put.
    stable = "const b=document.querySelector('.ru-board'); return b.scrollTop"
    for _ in range(2):
        last, t0 = None, time.time()
        while time.time() - t0 < 2:
            now = c.eval(stable)
            if now == last: break
            last = now; time.sleep(0.12)
        c.eval(f"""const s = document.querySelector('.ru-gap[data-space="{j}"]'); const b = document.querySelector('.ru-board');
          const r = s.getBoundingClientRect(), br = b.getBoundingClientRect();
          b.scrollTo({{top: b.scrollTop + (r.top + r.height/2) - (br.top + br.height/2), behavior: 'instant'}}); return 1""")
        time.sleep(0.08)

SLOT_JS = "const s=document.querySelector('.ru-slot'); if(!s) return null; const r=s.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]"

LIFT = 72  # ui.js TOUCH_LIFT

def chip_matches(c, j):
    chip, gap = c.eval(f"""return [(document.querySelector('.ru-hand-chip')||{{}}).textContent,
      (document.querySelector('.ru-gap[data-space="{j}"] .t')||{{}}).textContent]""")
    check(chip and chip == gap, f"while dragging, the tile says where it will land ({chip!r} vs gap {gap!r})")

def slot_matches(c, tx, ty, how, j):
    s = c.eval(SLOT_JS)
    if how == "touch": ty = ty - LIFT
    ok = s is not None and abs(s[1] - ty) < 12
    check(ok, f"{how} to space {j}: 'Drop here' shows under the finger before letting go (slot {s}, aim {[round(tx), round(ty)]})")

def do_move(c, how, j):
    if how == "tap":
        scroll_space(c, j)
        x, y = center(c, f'.ru-gap[data-space="{j}"]')
        click(c, x, y)
    elif how in ("drag", "touch"):
        # A person grabs the tile once it has landed in the tray; it bounces in
        # for 380 ms, and pressing mid-bounce misses it.
        t0 = time.time()
        while time.time() - t0 < 2 and c.eval("const h=document.querySelector('.ru-hand'); return h ? h.getAnimations().filter(a => a.playState === 'running').length : 0"):
            time.sleep(0.05)
        scroll_space(c, j)
        tx, ty = center(c, f'.ru-gap[data-space="{j}"]')
        gy = ty                                   # where the tile should end up
        if how == "touch": ty = ty + LIFT         # the finger, below the floating tile
        hx, hy = center(c, ".ru-hand")
        steps = 14
        if how == "drag":
            mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
            for i in range(1, steps + 1):
                mouse(c, "mouseMoved", hx + (tx - hx) * i / steps, hy + (ty - hy) * i / steps); time.sleep(0.012)
            time.sleep(0.05); slot_matches(c, tx, ty, how, j); chip_matches(c, j); mouse(c, "mouseReleased", tx, ty, 0)
        else:
            c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
            for i in range(1, steps + 1):
                c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx + (tx - hx) * i / steps, "y": hy + (ty - hy) * i / steps}]); time.sleep(0.012)
            time.sleep(0.05); slot_matches(c, tx, ty, how, j); chip_matches(c, j); c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
    elif how == "keys":
        c.eval("document.querySelector('.ru-hand').focus(); return 1")
        key(c, "ArrowDown")                      # space 0
        for _ in range(j): key(c, "ArrowUp")
        key(c, "Enter")

def overlaps(line):
    for i in range(len(line)):
        for k in range(i + 1, len(line)):
            a, b = line[i]["rect"], line[k]["rect"]
            if a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1:
                return (line[i]["id"], line[k]["id"])
    return None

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
        do_move(c, how, j)
        wait_ready(c)
        time.sleep(0.35)  # the other tiles finish gliding (300 ms) before we measure
        after = state(c)
        n += 1
        where = f"{label} {deck} move {n} ({how}, aimed {j}, true {truth})"
        ids = [t["id"] for t in after["line"]]
        if not check(st["hand"] in ids, where + ": tile landed on the path"):
            continue
        placed = after["line"][ids.index(st["hand"])]
        check(ids.index(st["hand"]) == truth, where + ": tile ends in its true place")
        check(placed["wrong"] == (j != truth), where + ": verdict matches the drop")
        check(after["hearts"] == st["hearts"] - (1 if j != truth else 0), where + ": hearts")
        av = [VALUE[i] for i in ids]
        check(all(av[i - 1] <= av[i] for i in range(1, len(av))), where + ": path in true order")
        bots = [t["bottom"] for t in after["line"]]
        check(all(bots[i - 1] < bots[i] for i in range(1, len(bots))), where + ": higher values sit higher on screen")
        ov = overlaps(after["line"])
        check(ov is None, where + f": no tiles overlap {ov or ''}")
        hit = next((t["id"] for t in after["line"] for g in after["gaps"]
                    if t["rect"][0] < g[2] - 1 and g[0] < t["rect"][2] - 1 and t["rect"][1] < g[3] - 1 and g[1] < t["rect"][3] - 1), None)
        check(hit is None, where + f": no tile sits on a gap bar {hit or ''}")
    return n

OFF_SCREEN_JS = """
  const W = innerWidth;
  return [...document.querySelectorAll('.ru button, .ru a, .ru [role=button]')].filter(b => {
    const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
    return r.width && cs.visibility !== 'hidden' && (r.left < -1 || r.right > W + 1);
  }).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 24) + ' [' + Math.round(b.getBoundingClientRect().left) + '..' + Math.round(b.getBoundingClientRect().right) + ']');
"""

def no_sideways(c, what):
    # Scroll width can't see anything off the LEFT edge, so look at every control too.
    off = c.eval(OFF_SCREEN_JS)
    check(not off, f"{what}: every button is on screen {off[:5]}")
    w = c.eval("return [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.querySelector('.ru').scrollWidth, document.querySelector('.ru').clientWidth]")
    check(w[0] <= w[1] and w[2] <= w[3], f"{what}: no sideways scroll {w}")

CONTRAST_JS = """
  function rgb(s){ const m = s.match(/[\\d.]+/g); return m ? m.map(Number) : [0,0,0,0]; }
  function lum(c){ const f = v => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }; return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); }
  function bg(el){ for (; el; el = el.parentElement) { const c = rgb(getComputedStyle(el).backgroundColor); if ((c[3] === undefined ? 1 : c[3]) > 0.99) return c; } return [255,255,255,1]; }
  const bad = [];
  const root = document.querySelector('.ru');
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('.ru-sr') || el.closest('[aria-hidden=true]')) continue;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
    if (el.closest('.ru-overlay, .ru-hints') === null && root.querySelector(':scope > .ru-overlay, :scope > .ru-hints')) continue;
    const fg = rgb(cs.color), b = bg(el);
    const L1 = lum(fg), L2 = lum(b), ratio = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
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
        start(c, "price")
        check(c.eval("return !!document.querySelector('.ru-hints')"), "hints show on the first game")
        contrast(c, "hints"); shot(c, "phone-hints.png")
        c.eval("[...document.querySelectorAll('.ru-hints button')].find(b => b.textContent === 'Got it').click(); return 1")
        check(not c.eval("return !!document.querySelector('.ru-hints')"), "Got it closes the hints")
        c.eval("document.querySelector('.ru-bar .ru-btn:not(.ru-btn-icon)').click(); return 1"); wait_ready(c)
        start(c, "price")
        check(not c.eval("return !!document.querySelector('.ru-hints')"), "hints not shown again")

def phone_tap():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "price", "tap", 10 if QUICK else 24, "phone", random.Random(7))
        shot(c, "phone-game.png"); contrast(c, "phone game light"); no_sideways(c, "phone game")

def phone_touch():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "founded", "touch", 8 if QUICK else 18, "phone", random.Random(8))

def phone_keys():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "temperature", "keys", 6 if QUICK else 14, "phone", random.Random(9))

def phone_details_end():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "elevation", "tap", 6 if QUICK else 10, "phone", random.Random(10))
        c.eval("document.querySelector('.ru-tile').click(); return 1"); c.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "tapping a tile shows its details")
        contrast(c, "details"); shot(c, "phone-details.png")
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
        c.eval("document.querySelector('[data-act=again]').click(); return 1"); wait_ready(c)
        check(not c.eval("return !!document.querySelector('.ru-panel')") and state(c)["hearts"] == 3, "Play again starts a fresh game")
        c.eval("document.querySelector('.ru-bar .ru-btn:not(.ru-btn-icon)').click(); return 1"); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.state") == "home" and not c.eval("return !!document.querySelector('.ru-overlay')"), "Exit goes home, nothing left on top")

def phone_autoscroll():
    """A long path: hold the tile at the top edge and the path scrolls to reveal more."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        for _ in range(12):   # build a line taller than the screen, all right
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c); time.sleep(0.3)
        c.eval("const b=document.querySelector('.ru-board'); b.scrollTo({top: b.scrollHeight, behavior: 'instant'}); return 1"); time.sleep(0.4)
        before = c.eval("return document.querySelector('.ru-board').scrollTop")
        check(before > 100, f"the path is taller than the screen (scroll {before})")
        hx, hy = center(c, ".ru-hand")
        top = c.eval("return document.querySelector('.ru-board').getBoundingClientRect().top")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        for i in range(1, 16):
            c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": hy + (top + 20 - hy) * i / 15}]); time.sleep(0.015)
        time.sleep(1.4)   # rest at the top edge
        during = c.eval("return document.querySelector('.ru-board').scrollTop")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); wait_ready(c)
        check(during < before - 150, f"resting at the top edge scrolls the path up ({before} -> {during})")

def touch_drag(c, pts, release=True):
    c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": pts[0][0], "y": pts[0][1]}])
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for i in range(1, 11):
            c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x0 + (x1 - x0) * i / 10, "y": y0 + (y1 - y0) * i / 10}]); time.sleep(0.012)
    time.sleep(0.08)
    if release: c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])

def settle_hand(c):
    t0 = time.time()
    while time.time() - t0 < 2 and c.eval("const h=document.querySelector('.ru-hand'); return h ? h.getAnimations().filter(a => a.playState === 'running').length : 0"):
        time.sleep(0.05)

def phone_round2():
    """Round 2: the start fills the screen, let go anywhere, put back, difficulty, graphics."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        geo = c.eval("""const b=document.querySelector('.ru-board').getBoundingClientRect(), t=document.querySelector('.ru-tile').getBoundingClientRect(),
          tr=document.querySelector('.ru-track'); return [b.top, b.height, t.top + t.height/2, tr.offsetHeight, document.querySelector('.ru-board').clientHeight]""")
        check(geo[3] >= geo[4] - 1, f"a short path fills the board (track {geo[3]} vs board {geo[4]})")
        frac = (geo[2] - geo[0]) / geo[1]
        check(0.25 < frac < 0.75, f"the first tile starts near the middle, not the bottom ({frac:.2f} of the way down)")
        check(c.eval("return !!document.querySelector('.ru-scenery .hill1') && document.querySelectorAll('.ru-sign').length === 2"), "scenery and both signposts are drawn")
        check(c.eval("return document.querySelectorAll('.ru-tile .ru-pic svg').length === document.querySelectorAll('.ru-tile').length"), "every tile has its little drawing")
        # Let go anywhere: drag to a gap, wander off to the far left edge, let go.
        settle_hand(c); scroll_space(c, 1)
        st = state(c); vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
        hx, hy = center(c, ".ru-hand"); gx, gy = center(c, '.ru-gap[data-space="1"]')
        touch_drag(c, [(hx, hy), (gx, gy + LIFT), (6, gy + LIFT)])
        wait_ready(c); time.sleep(0.4)
        after = state(c); ids = [t["id"] for t in after["line"]]
        check(st["hand"] in ids, "let go off to the side: the tile still drops into the open gap")
        if st["hand"] in ids:
            check(after["line"][ids.index(st["hand"])]["wrong"] == (truth != 1), "let go off to the side: judged at the gap that was open")
        # Put back: drag up over the path, then back down onto the tray, let go.
        settle_hand(c)
        st = state(c); hx, hy = center(c, ".ru-hand"); gx, gy = center(c, '.ru-gap[data-space="0"]')
        touch_drag(c, [(hx, hy), (gx, gy + LIFT), (hx, hy)])
        time.sleep(0.5); after = state(c)
        check(after["hand"] == st["hand"] and len(after["line"]) == len(st["line"]) and after["hearts"] == st["hearts"],
              "letting go over the tray puts the tile back: nothing placed, no heart lost")
        # Streak burst at 5 in a row.
        for _ in range(8):
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]]))
            wait_ready(c)
            if c.eval("return !!document.querySelector('.ru-burst')"): break
        burst = c.eval("return (document.querySelector('.ru-burst')||{}).textContent")
        check(bool(burst) and "in a row" in burst, f"a burst marks every 5 in a row ({burst!r})")
        shot(c, "phone-burst.png")
        wait_ready(c); time.sleep(1.8)
        shot(c, "phone-scenery.png"); contrast(c, "scenery game")
        # End art: lose on purpose.
        for _ in range(4):
            st = state(c)
            if st["over"] or not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
            do_move(c, "tap", 0 if truth else len(vals)); wait_ready(c)
        art = c.eval("const a=document.querySelector('.ru-end-art'); return a && a.dataset.art")
        title = c.eval("return (document.querySelector('#ru-end-title')||{}).textContent")
        check(art in ("trophy", "medal", "flag"), f"the end panel has its drawing ({art}, '{title}')")
        check(title == "New best streak!" and art == "trophy", f"a first streak of 5+ is a new best, with a trophy ('{title}', {art})")
        shot(c, "phone-end-art.png"); contrast(c, "end art")

def pick_level(c, lvl):
    # Real taps at real screen positions: a script's .click() works even on a
    # button that is off the screen, which once hid Easy from every phone.
    c.eval("document.querySelector('.ru-home').scrollTop = 0; return 1")
    x, y = center(c, "[data-act=level]"); click(c, x, y); time.sleep(0.2)
    check(c.eval("return !!document.querySelector('.ru-level-menu')"), f"tapping the difficulty button opens the menu (for {lvl})")
    no_sideways(c, f"difficulty menu ({lvl})")
    x, y = center(c, f".ru-level-menu .ru-level[data-level={lvl}]"); click(c, x, y); time.sleep(0.2)
    check(c.eval("return document.querySelector('[data-act=level]').dataset.level") == lvl, f"tapping {lvl} chooses it")

def rects_overlap(a, b):
    return a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1

MAP_JS = """
  const R = e => (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect());
  return {
    stops: [...document.querySelectorAll('.ru-stop')].map(e => ({ id: e.dataset.deck, token: R(e.querySelector('.ru-token')), name: R(e.querySelector('.ru-stop-name')) })),
    regions: [...document.querySelectorAll('.ru-region')].map(e => ({ t: e.textContent, r: R(e) })),
    decos: [...document.querySelectorAll('.ru-map-deco')].map(R)
  };
"""

def map_layout_ok(c, what):
    m = c.eval(MAP_JS)
    boxes = [("stop " + s_["id"], s_["token"]) for s_ in m["stops"]] + [("label " + s_["id"], s_["name"]) for s_ in m["stops"]] + [("region " + r["t"], r["r"]) for r in m["regions"]]
    clash = next(((a, b) for i, (a, ra) in enumerate(boxes) for (b, rb) in boxes[i + 1:]
                  if not (a.split()[1:] == b.split()[1:]) and rects_overlap(ra, rb)), None)
    check(clash is None, f"{what}: no stop, label or region sits on another {clash or ''}")
    deco_hit = next((n for n, r in boxes for d in m["decos"] if rects_overlap(r, d)), None)
    check(deco_hit is None, f"{what}: no tree or cloud covers a stop or region {deco_hit or ''}")
    return m

def phone_map():
    """The home map: every category is a stop, grouped in order; medals, last played, quick play, week."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        m = map_layout_ok(c, "phone map")
        check(len(m["stops"]) == len(DECKS), f"every category is a stop ({len(m['stops'])} of {len(DECKS)})")
        check([r["t"] for r in m["regions"]] == ["Money", "Big and small", "Nature and science", "Pop culture", "World", "Food and time"], "regions in order: " + str([r["t"] for r in m["regions"]]))
        check(c.eval("return document.querySelectorAll('.ru-week .ru-day').length") == 7, "the daily card shows the week")
        check(not c.eval("return !!document.querySelector('.ru-medal, .ru-pin')"), "no medals or pins before playing")
        # The level menu opens, and Escape closes it.
        c.eval("document.querySelector('[data-act=level]').click(); return 1"); time.sleep(0.15)
        check(c.eval("return !!document.querySelector('.ru-level-menu')"), "the difficulty button opens its menu")
        contrast(c, "level menu"); shot(c, "phone-level-menu.png")
        key(c, "Escape"); time.sleep(0.1)
        check(not c.eval("return !!document.querySelector('.ru-level-menu')"), "Escape closes the difficulty menu")
        # Quick play starts a game.
        c.eval("document.querySelector('[data-act=quick]').click(); return 1"); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.state") == "ready", "Quick play starts a game")
        c.eval("document.querySelector('.ru-bar .ru-btn:not(.ru-btn-icon)').click(); return 1"); wait_ready(c)
        # A bronze medal: 5 in a row on Height, then lose.
        start(c, "height")
        for _ in range(7):
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        for _ in range(4):
            st = state(c)
            if st["over"] or not st["hand"]: break
            vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
            do_move(c, "tap", 0 if truth else len(vals)); wait_ready(c)
        sub = c.eval("return (document.querySelector('.ru-end-sub')||{}).textContent || ''")
        check("bronze medal" in sub, f"the end panel says a medal was earned ({sub!r})")
        c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
        medal = c.eval("const m=document.querySelector('[data-deck=height] .ru-medal'); return m && [m.dataset.m, m.textContent]")
        check(medal is not None and medal[0] == "bronze" and int(medal[1]) >= 5, f"the Height stop shows its bronze medal ({medal})")
        pin = c.eval("return [...document.querySelectorAll('.ru-pin')].map(p => p.closest('.ru-stop').dataset.deck)")
        check(pin == ["height"], f"'Last played' marks Height only ({pin})")
        c.eval("document.querySelector('[data-deck=height]').scrollIntoView({block: 'center'}); return 1"); time.sleep(0.3)
        shot(c, "phone-map-medal.png"); contrast(c, "map with medal")
        # Medals are per difficulty: on Hard, Height has none yet.
        pick_level(c, "hard")
        check(not c.eval("return !!document.querySelector('[data-deck=height] .ru-medal')"), "medals belong to a difficulty: none on Hard yet")
        map_layout_ok(c, "phone map after playing")

def desktop_map():
    with Chrome(1280, 800) as c:
        fresh(c)
        map_layout_ok(c, "desktop map")
        play_on_screen(c, "desktop home")
        c.eval("document.querySelector('[data-act=theme]').click(); return 1"); time.sleep(0.2)
        contrast(c, "desktop map dark"); shot(c, "desktop-map-dark.png")

def phone_levels():
    with phone_c() as c:
        touch_on(c); fresh(c)
        check(c.eval("return document.querySelector('[data-act=level]').dataset.level") == "normal", "Normal is chosen by default")
        shot(c, "phone-home-levels.png"); contrast(c, "home with levels")
        check("Medium" in c.eval("return document.querySelector('[data-act=level]').textContent"), "the middle level is called Medium")
        c.eval("document.querySelector('[data-act=level]').click(); return 1"); time.sleep(0.15)
        words = c.eval("return [...document.querySelectorAll('.ru-level')].map(b => b.textContent)")
        check(len(words) == 3 and "Well-known" in words[0] and "Lesser-known" in words[1] and "Obscure" in words[2], f"the menu says what each level deals {words}")
        check(c.eval("return [...document.querySelectorAll('.ru-level .ru-bars')].map(b => b.querySelectorAll('[data-on=true]').length).join()") == "1,2,3", "the menu shows one, two and three bars")
        c.eval("document.querySelector('[data-act=level]').click(); return 1"); time.sleep(0.15)
        for lvl, hearts, most in (("easy", 3, 1), ("hard", 3, 3), ("normal", 3, 2)):
            pick_level(c, lvl)
            check(c.eval("return document.querySelector('[data-act=level]').dataset.level") == lvl, f"{lvl} can be chosen")
            start(c, "speed")
            check(c.eval("return document.querySelectorAll('.ru-heart').length") == hearts, f"{lvl}: {hearts} hearts")
            # Play real tiles and look at which cards this level actually deals.
            met = []
            for _ in range(8):
                st = state(c)
                if not st["hand"]: break
                met.append(KNOWN[st["hand"]])
                vals = [VALUE[t["id"]] for t in st["line"]]
                do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
            check(max(met) <= most, f"{lvl} deals nothing less familiar than its rating {met}")
            # Whether it leads with them is measured over thousands of tiles in the
            # rules tests; eight tiles can only show the level is wired up.
            check(most in met, f"{lvl} does deal its own kind of card {met}")
            if lvl == "hard": shot(c, "phone-hard.png")
            c.eval("document.querySelector('.ru-bar .ru-btn:not(.ru-btn-icon)').click(); return 1"); wait_ready(c)
        pick_level(c, "hard")
        c.goto(BASE, settle=0.8); wait_ready(c)
        check(c.eval("return document.querySelector('[data-act=level]').dataset.level") == "hard", "the level is remembered after a reload")
        c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c)
        first = state(c)
        check(all(KNOWN[t["id"]] <= 2 for t in first["line"]) and KNOWN[first["hand"]] <= 2, "the daily deals Medium's cards even when the player has chosen Hard")

FIT_JS = """
  const out = { overV: [], overGap: [], overL: [], smallest: 99, total: 0 };
  return fetch('dist/decks.json').then(r => r.json()).then(all => {
    const E = window.RankUpEngine, R = window.RankUp;
    const v = document.querySelector('.ru-tile .v'), l = document.querySelector('.ru-tile .l');
    const gap = document.querySelector('.ru-gap .t');
    for (const d of all.decks) {
      const sorted = d.cards.slice().sort((a, b) => a.value - b.value);
      sorted.forEach((c, i) => {
        out.total++;
        const f = E.format(c.value, d.format);
        v.textContent = f; R.fitText(v, R.MIN_VALUE_PX);
        out.smallest = Math.min(out.smallest, parseFloat(getComputedStyle(v).fontSize));
        if (v.scrollWidth > v.clientWidth + 0.5) out.overV.push(d.id + ': ' + f);
        l.textContent = c.label;
        if (l.scrollHeight > l.clientHeight + 1) out.overL.push(d.id + ': ' + c.label);
        if (i) {
          gap.textContent = R.betweenText(E.format(sorted[i - 1].value, d.format), f); R.fitText(gap, R.MIN_GAP_PX);
          if (gap.scrollWidth > gap.clientWidth + 0.5) out.overGap.push(d.id + ': ' + gap.textContent);
        }
      });
    }
    return out;
  });
"""

def fits():
    """Every number, gap and name in every deck, measured on the real tile at each screen size."""
    for name, w, h, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h, mobile=mob) as c:
            fresh(c); start(c, "price"); time.sleep(0.5)
            r = c.eval(FIT_JS)
            print(f"  {name}: {r['total']} cards, smallest number {r['smallest']} px, names over two lines: {len(r['overL'])}")
            check(r["total"] > 1000, f"{name}: measured every card ({r['total']})")
            check(not r["overV"], f"{name}: no number is cut off {r['overV'][:6]}")
            check(not r["overGap"], f"{name}: no gap's words are cut off {r['overGap'][:6]}")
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
        c.eval("document.querySelector('.ru-bar .ru-btn:not(.ru-btn-icon)').click(); return 1"); wait_ready(c)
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
  const R = e => e.getBoundingClientRect();
  const a = R(document.querySelector('.ru-brand')), b = R(document.querySelector('[data-act=level]')), d = R(document.querySelector('[data-act=theme]'));
  return { oneRow: Math.abs((a.top + a.bottom) - (b.top + b.bottom)) < 8 && Math.abs((b.top + b.bottom) - (d.top + d.bottom)) < 8,
           clear: a.right <= b.left + 0.5, fits: d.right <= innerWidth - 4 };
"""

def header():
    """The header stays on one row and the difficulty menu is usable, at every screen size, in the words we use."""
    for name, w, h_, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h_, mobile=mob) as c:
            if mob: touch_on(c)
            fresh(c)
            r = c.eval(HEADER_JS)
            check(r["oneRow"] and r["clear"] and r["fits"], f"{name}: logo, difficulty and theme share one clear row {r}")
            for lvl in ("easy", "hard", "normal"): pick_level(c, lvl)
            x, y = center(c, "[data-act=level]"); click(c, x, y); time.sleep(0.2)
            shot(c, "menu-" + name.replace(" ", "-") + ".png"); contrast(c, name + " difficulty menu")
            text = c.eval("return document.querySelector('.ru').innerText")
            check("Normal" not in text, f"{name}: the word Normal is gone from the home page")
            check("always Medium" in text, f"{name}: the menu says the daily puzzle is always Medium")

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
        play(c, "price", "drag", 8 if QUICK else 16, "desktop", random.Random(11))
        shot(c, "desktop-game.png"); contrast(c, "desktop game"); no_sideways(c, "desktop game")

def desktop_tap_keys():
    with Chrome(1280, 800) as c:
        fresh(c); play(c, "boxoffice", "tap", 5 if QUICK else 10, "desktop", random.Random(13))
        fresh(c); play(c, "depth", "keys", 5 if QUICK else 10, "desktop", random.Random(14))

def themes():
    with Chrome(390, 844, mobile=True) as c:
        c.send("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
        fresh(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "light", "light by default even when the device asks for dark")
        c.eval("document.querySelector('[data-act=theme]').click(); return 1")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "dark", "Dark sticks after a reload")
        contrast(c, "home dark"); shot(c, "phone-home-dark.png")
        play(c, "price", "tap", 6, "dark", random.Random(3))
        contrast(c, "game dark"); shot(c, "phone-game-dark.png")
        c.eval("document.querySelector('.ru-tile').click(); return 1"); c.sleep(0.3); contrast(c, "details dark"); key(c, "Escape")
    with Chrome(1280, 800) as c:
        fresh(c)
        c.eval("document.querySelector('[data-act=theme]').click(); return 1")
        contrast(c, "desktop home dark"); shot(c, "desktop-home-dark.png")

def reduced():
    with Chrome(390, 844, mobile=True, reduced_motion=True) as c:
        fresh(c)
        check(c.eval("return document.querySelector('.ru').dataset.motion") == "reduce", "reduce motion is noticed")
        t0 = time.time()
        n = play(c, "weight", "tap", 10, "reduced", random.Random(5))
        check((time.time() - t0) / n < 2.0, f"reduce motion moves are quick ({(time.time() - t0) / n:.2f} s each)")

def daily():
    seqs = []
    for strategy in ("right", "random", "wrong-first"):
        rng = random.Random(len(strategy))
        with Chrome(390, 844, mobile=True) as c:
            fresh(c)
            if strategy == "wrong-first":
                # This player has 'seen' every card: the daily must not care.
                # They have also chosen Hard.
                c.eval("""localStorage.setItem('rankup:rankup:level', '"hard"');
                  return fetch('dist/decks.json').then(r => r.json()).then(all => { for (const d of all.decks)
                  localStorage.setItem('rankup:rankup:seen:' + d.id + ':normal', JSON.stringify(d.cards.map(x => x.id))); return 1; })""")
            deck = c.eval("return document.querySelector('.ru-daily h2').textContent")
            c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c)
            first = state(c)["line"][0]["id"]
            seq = [first]
            k = 0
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
                check(k == 8, f"a perfect daily is 8 placements ({k})")
                check("8/8" in c.eval("return document.querySelector('.ru-score b').textContent"), "a perfect daily scores 8/8")
                c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
                check(c.eval("return !document.querySelector('[data-play=daily]')"), "the daily can't be replayed the same day")
                check("8 of 8" in c.eval("return document.querySelector('.ru-daily h2').textContent"), "home shows today's result")
                shot(c, "phone-home-daily-done.png")
    decks = {d for _, d, _ in seqs}
    check(len(decks) == 1, f"everyone gets the same daily category {decks}")
    shortest = min(len(s) for _, _, s in seqs)
    check(all(s[:shortest] == seqs[0][2][:shortest] for _, _, s in seqs), "everyone gets the same daily tiles, whatever they answer")

if __name__ == "__main__":
    t0 = time.time()
    runs = [phone_home_hints, phone_tap, phone_touch, phone_keys, phone_details_end, phone_autoscroll, phone_round2, phone_levels, phone_map, phone_variety, header, phone_320, fits,
            desktop_drag, desktop_tap_keys, desktop_map, themes, reduced, daily]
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
