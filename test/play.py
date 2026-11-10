#!/usr/bin/env python3
"""Automatic players for Triviw (first called RankUp), in headless Chrome over DevTools (no tab anywhere).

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
  - a drag: the tile sticks to one space, between the right two tiles, on screen
  - a long path gathers so every tile is on screen and every space within reach
  - end panel, Play again, See path, Home, details card, first-game hint, rules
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
import cdp as _cdp
# The grow-into-the-game transition makes a tap land a frame later; the checks read the game at once.
_cdp.INIT_SCRIPT = "try { delete Document.prototype.startViewTransition; } catch (e) {}"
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
    line: tiles.map(t => ({ id: t.dataset.id, wrong: t.dataset.c === 'coral', bottom: (r => -(r.top + r.height / 2))(t.getBoundingClientRect()),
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
        if not hints: c.eval("localStorage.setItem('rankup:rankup:hintsSeen','true'); return 1")
        c.eval("localStorage.setItem('rankup:rankup:dlAsked', '\"later\"'); return 1")  # asked about the download already (final.py round10 tests the ask)
        # Played today already, so the day's streak moment doesn't cover what these players tap.
        c.eval("""const d = new Date(), p = (n) => (n < 10 ? '0' : '') + n, t = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
          localStorage.setItem('rankup:rankup:streak', JSON.stringify({ n: 1, last: t, best: 1, freezes: 0, played: [t], frozen: [] })); return 1""")
        c.goto(url, settle=0.2)
    t0 = time.time()
    while time.time() - t0 < 8 and c.eval("const r=document.querySelector('.ru'); return r && r.dataset.state") != "home":
        time.sleep(0.1)

def to_page(c, tab, want):
    """Opens a tab (play, cats, learned, you) unless its page is already showing."""
    if ru_state(c) == want: return
    c.eval(f"document.querySelector('[data-tab={tab}]').click(); return 1")
    t0 = time.time()
    while time.time() - t0 < 5 and ru_state(c) != want: time.sleep(0.05)

def to_catalog(c): to_home(c)   # the categories live on the home (round 3)
def to_home(c): to_page(c, "play", "home")

def start(c, deck):
    if not c.eval(f"return !!document.querySelector('.ru-region:not(.ru-quickrow) .ru-cat[data-deck={deck}]')"): to_home(c)
    # A category plays the way chosen on the home: these players play Classic.
    ok = c.eval(f"""const w = document.querySelector('.ru-way[data-way=classic]'); if (w && w.getAttribute('aria-checked') !== 'true') w.click();
      const b = document.querySelector('.ru-region:not(.ru-quickrow) .ru-cat[data-deck={deck}]');
      if (b) {{ b.click(); return 'ok'; }}
      return document.querySelector('.ru').dataset.state + ' / ' + location.href""")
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

OPEN_JS = """
  const j = %d, R = e => (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect());
  const tiles = [...document.querySelectorAll('.ru-tile')].sort((a,b) => (+a.dataset.index) - (+b.dataset.index));
  const hold = document.querySelector('.ru-hold'), board = document.querySelector('.ru-board');
  return { focus: document.querySelector('.ru').dataset.focus, hold: hold && R(hold), holdW: hold && hold.offsetWidth, board: R(board),
    near: tiles.filter(t => t.classList.contains('near')).map(t => +t.dataset.index),
    lower: tiles[j-1] ? R(tiles[j-1]) : null, upper: tiles[j] ? R(tiles[j]) : null,
    plus: getComputedStyle(document.querySelector('.ru-gap')).opacity };
"""

def open_ok(c, j, how):
    """Before letting go: the tile sticks to that space, tile-sized, on screen, between the right two."""
    time.sleep(0.32)  # the tiles finish opening
    o = c.eval(OPEN_JS % j)
    where = f"{how} to space {j}"
    if not check(o["hold"] is not None and o["focus"] == str(j), f"{where}: the tile is on that space ({o['focus']!r})"): return
    tiles = c.eval("return document.querySelector('.ru-tile').offsetWidth")
    check(o["holdW"] <= tiles + 8, f"{where}: the tile in the hand is tile-sized ({o['holdW']} vs {tiles})")
    want = [i for i in (j - 1, j) if (i >= 0 and i < c.eval("return document.querySelectorAll('.ru-tile').length"))]
    check(o["near"] == want, f"{where}: its two neighbours light up, no others ({o['near']} vs {want})")
    h_, b_ = o["hold"], o["board"]
    check(h_[1] >= b_[1] - 2 and h_[3] <= b_[3] + 2, f"{where}: the tile is on the board {h_} {b_}")
    mid = (h_[1] + h_[3]) / 2
    if o["upper"]: check(o["upper"][1] < mid, f"{where}: the tile above is higher on screen")
    if o["lower"]: check(o["lower"][3] > mid, f"{where}: the tile below is lower on screen")
    for name in ("upper", "lower"):
        if o[name]: check(not rects_overlap(h_, o[name]), f"{where}: the tile covers neither neighbour ({name})")

def steady_hand(c):
    # A person grabs the tile once it has landed in the tray.
    t0 = time.time()
    while time.time() - t0 < 2 and c.eval("const h=document.querySelector('.ru-hand'); return h ? h.getAnimations().filter(a => a.playState === 'running').length : 0"):
        time.sleep(0.05)

def seek(c, j, move, x, y, stop_y, step):
    """Moves a finger or mouse a little at a time and stops when the tile is on space j,
    as a person does: watching the tile, not measuring."""
    while True:
        move(x, y)
        time.sleep(0.008)
        if c.eval("return document.querySelector('.ru').dataset.focus") == str(j): return y
        y -= step
        if y < stop_y: return None

def do_move(c, how, j):
    if how == "tap":
        scroll_space(c, j)
        x, y = center(c, f'.ru-gap[data-space="{j}"]')
        click(c, x, y)
    elif how == "drag":
        steady_hand(c)
        hx, hy = center(c, ".ru-hand")
        b = c.eval("const r=document.querySelector('.ru-board').getBoundingClientRect(); return [r.left+r.width/2, r.top, r.bottom]")
        mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
        for i in range(1, 9): mouse(c, "mouseMoved", hx + (b[0] - hx) * i / 8, hy + (b[2] - 4 - hy) * i / 8); time.sleep(0.01)
        check(seek(c, j, lambda x, y: mouse(c, "mouseMoved", x, y), b[0], b[2] - 4, b[1], 4) is not None, f"mouse reaches space {j}")
        open_ok(c, j, how)
        r = c.eval("const r=document.querySelector('.ru-hold').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]")
        mouse(c, "mouseReleased", r[0], r[1], 0)
    elif how == "touch":
        steady_hand(c)
        hx, hy = center(c, ".ru-hand")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        check(seek(c, j, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 5) is not None, f"finger reaches space {j}")
        open_ok(c, j, how)
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
    elif how == "keys":
        c.eval("document.querySelector('.ru-hand').focus(); return 1")
        key(c, "ArrowDown")                      # space 0
        for _ in range(j): key(c, "ArrowUp")
        time.sleep(0.05)
        check(c.eval("return document.querySelector('.ru').dataset.focus") == str(j), f"keys choose space {j}")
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
  // The region buttons are a row you swipe sideways: the row itself must be on screen.
  return [...document.querySelectorAll('.ru button, .ru a, .ru [role=button]')].filter(b => {
    const row = b.closest('.ru-filters, .ru-shelf, .ru-subjtabs'), r = (row || b).getBoundingClientRect(), cs = getComputedStyle(b);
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
  function bgs(el){ const layers = []; const done = (list) => list.map((b) => layers.reduceRight((u, t) => over(t, u), b));
    for (; el; el = el.parentElement) { const cs = getComputedStyle(el); const c = rgb(cs.backgroundColor);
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
    if (el.closest('.ru-overlay, .ru-hints') === null && root.querySelector(':scope > .ru-overlay, :scope > .ru-hints')) continue;
    const fg = rgb(cs.color);
    const ratio = Math.min(...bgs(el).map(b => { const L1 = lum(over(fg, b)), L2 = lum(b); return (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); }));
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
        # The home (his picks, 9 Nov 2026): the rule of the mode as the biggest words, three modes, Play;
        # then Today's trivia as its name and one small line.
        said = c.eval("return document.querySelector('.ru-today .sub').textContent")
        head = c.eval("return document.querySelector('.ru-today h2').textContent")
        check(head == "Today's trivia" and " to " in said, f"today's box says Today's trivia and one small line ({head!r}, {said!r})")
        extra = c.eval("return [...document.querySelectorAll('.ru-today *')].filter(e => e.children.length === 0 && e.textContent.trim() && !e.closest('.ru-cal')).map(e => e.textContent.trim())")
        check(len(extra) == 3, f"today's box holds only its name, one line and Play {extra}")
        ways = c.eval("return [...document.querySelectorAll('.ru-way')].map(b => b.textContent.trim())")
        check(ways == ["Trivia", "Rush", "Classic"], f"three ways to play the one game, side by side, by his names of 10 Nov 2026 {ways}")
        first = c.eval("""const bar = document.querySelector('.ru-tabs').getBoundingClientRect().top;
          return ['[data-play=daily]', '.ru-ways', '.ru-herobig', '.ru-heroplay'].map(q => document.querySelector(q).getBoundingClientRect().bottom <= bar)""")
        check(all(first), f"today's Play, the three modes, the rule and Play all show without scrolling {first}")
        check(c.eval("return !!document.querySelector('.ru-streakpill')"), "the streak sits at the top of the home")
        check(not c.eval("return !!document.querySelector('.ru-tab[data-tab=cats]')"), "no Categories tab: the categories are on the home")
        # His ruling (7 Nov 2026): nothing moves on the Today card.
        moving = c.eval("return [...document.querySelectorAll('.ru-today, .ru-today *')].filter(e => getComputedStyle(e).animationName !== 'none').map(e => e.className)")
        check(not moving, f"nothing on the Today card is animated {moving}")
        c.resize(390, 664, mobile=True); time.sleep(0.3)
        play_on_screen(c, "phone home in Safari (390 by 664)")
        shot(c, "phone-home-664.png")
        c.resize(390, 844, mobile=True); time.sleep(0.2)
        start(c, "price")
        check(c.eval("return !document.querySelector('.ru-hints-card')"), "no How to play box on the first game")
        # His rule (8 Nov 2026): no tutorial a normal person doesn't need.
        check(c.eval("return !document.querySelector('.ru-hint') && !document.querySelector('.ru-ghost')"), "the first game has no tutorial")
        contrast(c, "first game"); time.sleep(0.4); shot(c, "phone-hints.png")
        c.eval("document.querySelector('.ru-help').click(); return 1"); time.sleep(0.2)
        check(c.eval("return !!document.querySelector('.ru-hints-card')"), "the ? button shows the rules")
        contrast(c, "rules"); shot(c, "phone-rules.png")
        c.eval("[...document.querySelectorAll('.ru-hints-card button')].find(b => b.textContent === 'Got it').click(); return 1"); time.sleep(0.1)
        check(not c.eval("return !!document.querySelector('.ru-hints-card')"), "Got it closes the rules")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        start(c, "price")
        check(not c.eval("return !!document.querySelector('.ru-hint')"), "the hint is not shown again")

def phone_tap():
    with phone_c() as c:
        touch_on(c); fresh(c)
        play(c, "price", "tap", 10 if QUICK else 24, "phone", random.Random(7))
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
        c.eval("document.querySelector('.ru-tile').click(); return 1"); c.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "tapping a tile shows its details")
        contrast(c, "details"); shot(c, "phone-details.png")
        src = c.eval("const a=document.querySelector('.ru-detail a'); return a && [a.textContent, a.href]")
        host = src[1].split("/")[2] if src else ""
        named = src[0].replace("Source: ", "") if src else ""
        check(src and ((named == "Wikipedia") == ("wikipedia.org" in host)) and (named == "Wikipedia" or host.endswith(named) or named in ("Wikidata", "Internet Archive")), f"the details name the card's real source ({src})")
        names = c.eval("""return ['https://www.forbes.com/x', 'https://registrar.fas.harvard.edu/y', 'https://en.wikipedia.org/wiki/Z', 'https://www.bbc.co.uk/a', 'https://fdc.nal.usda.gov/b'].map(RankUp.sourceName)""")
        check(names == ["forbes.com", "harvard.edu", "Wikipedia", "bbc.co.uk", "usda.gov"], f"a source is named by its site, not always Wikipedia ({names})")
        check(c.eval("return document.querySelector('.ru-detail .ru-where').textContent.includes('it:')"), "the details say what is either side")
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
        check("You missed this one" in got and ("too low" in got or "too high" in got), f"the end panel names the tile you missed by most ({got!r})")
        # See path: the panel steps aside, the tiles can be read, and it comes back.
        c.eval("document.querySelector('[data-act=path]').click(); return 1"); time.sleep(0.2)
        check(c.eval("return getComputedStyle(document.querySelector('.ru-overlay')).display") == "none", "See path moves the panel aside")
        shot(c, "phone-path.png")
        c.eval("document.querySelector('.ru-tile').click(); return 1"); time.sleep(0.2)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "after the game, tiles still show their details")
        key(c, "Escape"); time.sleep(0.1)
        c.eval("document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.1)
        check(c.eval("return getComputedStyle(document.querySelector('.ru-panel').parentElement).display") != "none", "Back to results brings the panel back")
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

def phone_long_path():
    """A long path: the whole of it comes on screen while dragging, and every space is within reach."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        for _ in range(14):   # build a line taller than the screen, all right
            st = state(c)
            if not st["hand"]: break
            vals = [VALUE[t_["id"]] for t_ in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c); time.sleep(0.15)
        sizes = c.eval("const b=document.querySelector('.ru-board'); return [b.scrollHeight, b.clientHeight]")
        check(sizes[0] > sizes[1] + 100, f"the path is taller than the screen {sizes}")
        n = len(state(c)["line"])
        # Scrolled to the middle: wherever you are, a drag gathers it all.
        c.eval("const b=document.querySelector('.ru-board'); b.scrollTop = (b.scrollHeight-b.clientHeight)/2; return 1"); time.sleep(0.2)
        steady_hand(c)
        hx, hy = center(c, ".ru-hand")
        top = c.eval("return document.querySelector('.ru-board').getBoundingClientRect().top")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seen, y, moved_at_top = [], hy, None
        while y > top:
            y -= 4
            c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": y}]); time.sleep(0.006)
            f = c.eval("return document.querySelector('.ru').dataset.focus")
            if f != "" and (not seen or seen[-1] != int(f)): seen.append(int(f))
            if seen and seen[-1] == n: moved_at_top = hy - y; break
        check(seen == list(range(0, n + 1)), f"pulling up visits every space in order, none skipped ({seen})")
        board_h = sizes[1]
        # Pick up and part (8 Nov 2026): the tile rides just above the finger, so the top space is reached with the finger still on the board.
        check(moved_at_top is not None and moved_at_top <= board_h + 20, f"the top space is reached with the finger on the board: {moved_at_top} px of a {board_h} px board")
        time.sleep(0.5)
        vis = c.eval("""const b=document.querySelector('.ru-board').getBoundingClientRect(), all=[...document.querySelectorAll('.ru-tile')];
          return [all.filter(t=>{const r=t.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1}).length, all.length]""")
        check(vis[0] == vis[1], f"every tile is on screen during the drag {vis}")
        shot(c, "phone-long-drag.png")
        # Numbers stay readable: nothing covers the top of a tile on the same side by more than the name.
        cov = c.eval("""const all=[...document.querySelectorAll('.ru-tile')].map(t=>({r:t.getBoundingClientRect(),z:+getComputedStyle(t).zIndex||0,id:t.dataset.id}));
          let bad=[]; for(const a of all) for(const b of all){ if(a===b||b.z<=a.z) continue; const sameCol=a.r.left<b.r.right-1&&b.r.left<a.r.right-1; if(sameCol&&b.r.top<a.r.top+28&&b.r.bottom>a.r.top+2) bad.push(a.id); } return bad""")
        check(not cov, f"every tile's number still shows during the drag {cov[:4]}")
        # Back to where it started: nothing is placed, and the path returns as it was.
        for i in range(1, 20): c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": y + (hy + 4 - y) * i / 19}]); time.sleep(0.006)
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.8)
        check(len(state(c)["line"]) == n and not c.eval("return !!document.querySelector('.ru-hold')"), "bringing the tile back to the tray places nothing")
        over = c.eval("""const b=document.querySelector('.ru-board').getBoundingClientRect(), all=[...document.querySelectorAll('.ru-tile')];
          return all.filter(t=>{const r=t.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1}).length""")
        check(4 <= over <= 8, f"at rest the path scrolls again, showing about 5 or 6 tiles ({over})")
        shot(c, "phone-long-rest.png")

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
        check(c.eval("return !document.querySelector('.ru-tile svg') && !document.querySelector('.ru-gap .t') && document.querySelectorAll('.ru-gap .dot').length === document.querySelectorAll('.ru-gap').length"), "tiles carry no icon; each space is a small +, with no sentence")
        # Let go anywhere: pull up to a space, wander off to the far left edge, let go.
        settle_hand(c)
        st = state(c); vals = [VALUE[t["id"]] for t in st["line"]]; truth = sum(1 for v in vals if v < VALUE[st["hand"]])
        hx, hy = center(c, ".ru-hand")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        at = seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 5)
        c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": 6, "y": at}]); time.sleep(0.1)
        check(c.eval("return document.querySelector('.ru').dataset.focus") == "1", "wandering off to the side keeps the space that was open")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
        wait_ready(c); time.sleep(0.4)
        after = state(c); ids = [t["id"] for t in after["line"]]
        check(st["hand"] in ids, "letting go off to the side still places the tile in the open space")
        if st["hand"] in ids:
            check(after["line"][ids.index(st["hand"])]["wrong"] == (truth != 1), "judged at the space that was open")
        settle_hand(c)
        st = state(c); hx, hy = center(c, ".ru-hand")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seek(c, 0, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 5)
        # Put back: pull up over the path, then back to where it started, let go.
        c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": hx, "y": hy + 4}]); time.sleep(0.1)
        check(c.eval("return document.querySelector('.ru').dataset.focus") == "", "back at the start, no space is open")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
        time.sleep(0.5); after = state(c)
        check(after["hand"] == st["hand"] and len(after["line"]) == len(st["line"]) and after["hearts"] == st["hearts"],
              "letting go there puts the tile back: nothing placed, no heart lost")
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
        # Colour means height: warmer as the path climbs, and only a wrong tile is coral.
        tones = c.eval("""return [...document.querySelectorAll('.ru-tile')].sort((a,b)=>a.dataset.index-b.dataset.index).map(t=>({c:t.dataset.c, rgb:getComputedStyle(t).backgroundColor.match(/\\d+/g).map(Number)}))""")
        right = [x["rgb"] for x in tones if x["c"] == "ramp"]
        check(len(right) >= 3 and right[0][2] > right[0][0] and right[-1][0] > right[-1][2] + 60, f"tiles warm as the path climbs (bottom {right[0]}, top {right[-1]})")
        check(all(x["rgb"] != [255, 122, 107] for x in tones if x["c"] == "ramp"), "a right tile is never coral")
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
        sub = c.eval("return (document.querySelector('.ru-end-sub')||{}).textContent || ''")
        check(title.endswith(" right") and "New best" in sub and art == "trophy", f"a first 5+ in a row is a new best, with a trophy ('{title}', '{sub}', {art})")
        shot(c, "phone-end-art.png"); contrast(c, "end art")

def level_now(c):
    to_home(c)
    return c.eval("return (document.querySelector('.ru-level[aria-checked=true]')||{dataset:{}}).dataset.level")

def pick_level(c, lvl):
    to_home(c)
    if c.eval("const b = document.querySelector('[data-act=level]'); return b.getBoundingClientRect().width > 0 && document.querySelector('.ru-lvl').dataset.open !== 'true'"): tap(c, "[data-act=level]"); time.sleep(0.25)
    # Real taps at real screen positions: a script's .click() works even on a
    # button that is off the screen, which once hid Easy from every phone.
    c.eval(f"document.querySelector('.ru-level[data-level={lvl}]').scrollIntoView({{block:'center'}}); return 1"); time.sleep(0.1)
    x, y = center(c, f".ru-level[data-level={lvl}]")
    check(c.eval(f"const e=document.elementFromPoint({x},{y}); return !!e && !!e.closest('.ru-level[data-level={lvl}]')"), f"the {lvl} button is what's at its place on screen")
    click(c, x, y); time.sleep(0.2)
    check(level_now(c) == lvl, f"tapping {lvl} chooses it")
    no_sideways(c, f"difficulty ({lvl})")

def rects_overlap(a, b):
    return a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1

HOME_ONLY = (".ru-mix", "[data-act=carry]", "[data-act=level]", "[data-act=search]")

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

CARDS_JS = """return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].filter(b => !b.hidden).map(b => [b.dataset.deck, b.dataset.group])"""
SHOWN_JS = """return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].filter(b => !b.hidden && b.getBoundingClientRect().width).map(b => [b.dataset.deck, b.dataset.group])"""

def phone_hub():
    """The categories on the home: every category as a card, region by region; a phone shows each
    region's first row and Show all; search; medals per level and per way; nothing overlaps."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        cards = c.eval(CARDS_JS)
        check(len(cards) == len(DECKS) and {d for d, _ in cards} == set(DECKS), f"every category is a card on the home ({len(cards)} of {len(DECKS)})")
        want = ["Sport", "Film and TV", "Music", "Games", "Celebrities", "World", "History", "Nature and science", "Food and drink", "Everyday things"]
        order = []
        for _, g in cards:
            if not order or order[-1] != g: order.append(g)
        check(order == [g for g in want if g in order] and len(order) == len(set(order)), f"categories come region by region, in order {order}")
        heads = c.eval("return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-region-name')].map(x => x.textContent)")
        check(heads == [g for g in want if g in heads] and len(heads) == len(order), f"each region has its name over its cards {heads}")
        # Round 4: a phone swipes each subject's shelf sideways, so the page stays short; the first
        # three show whole and the fourth peeks, so the row reads as one you can swipe.
        rows = c.eval("""return [...document.querySelectorAll('.ru-region:not(.ru-quickrow)')].map(r => { const s = r.querySelector('.ru-shelf'), b = s.getBoundingClientRect();
          const whole = [...s.querySelectorAll('.ru-cat')].filter(x => { const q = x.getBoundingClientRect(); return q.right <= innerWidth + 1 && q.left >= -1; }).length;
          return [r.dataset.group, whole, s.querySelectorAll('.ru-cat').length, s.scrollWidth > s.clientWidth + 8 || s.querySelectorAll('.ru-cat').length <= 3]; })""")
        check(all(whole == min(3, total) and swipes for _, whole, total, swipes in rows), f"each subject shows three cards whole and swipes for the rest {rows}")
        boxes = c.eval("return [...document.querySelectorAll('.ru-cat')].filter(b => b.getBoundingClientRect().width).map(b => (r => [r.left, r.top, r.right, r.bottom])(b.getBoundingClientRect()))")
        clash = next(((i, k) for i in range(len(boxes)) for k in range(i + 1, len(boxes)) if rects_overlap(boxes[i], boxes[k])), None)
        check(clash is None, f"no two category cards overlap {clash}")
        names = c.eval("return [...document.querySelectorAll('.ru-cat-name')].filter(n => n.getBoundingClientRect().width && (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1)).map(n => n.textContent)")
        check(not names, f"every category name fits its card {names}")
        check(not c.eval("return !!document.querySelector('.ru-medal')"), "no medals before playing")
        tap(c, "[data-act=level]")
        check(c.eval("return [...document.querySelectorAll('.ru-lvlpop .ru-level')].filter(b => b.getBoundingClientRect().width).length") == 3, "the difficulty button opens three plain buttons")
        tap(c, "[data-act=level]")
        # His ruling (7 Nov 2026): a category card is its name and a drawing; no examples, no number.
        art = c.eval("return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].filter(b => b.querySelector('.ru-win .ru-art svg') && b.textContent.trim() === b.querySelector('.ru-cat-name').textContent).length")
        check(art == len(DECKS), f"every card is its name and a drawing, nothing else ({art} of {len(DECKS)})")
        # The page itself scrolls (no box inside it), and the three ways stay on top.
        c.eval("window.scrollTo(0, 1100); return 1"); time.sleep(0.25)
        sc = c.eval("return [scrollY, Math.round(document.querySelector('.ru-waybar').getBoundingClientRect().top), document.querySelector('.ru-page').scrollHeight <= document.querySelector('.ru-page').clientHeight + 1]")
        check(sc[0] >= 900 and abs(sc[1]) <= 1 and sc[2], f"the home scrolls as the web page and the way chosen stays on top {sc}")
        shot(c, "phone-cats-scrolled.png")
        c.eval("window.scrollTo(0, 0); return 1"); time.sleep(0.15)
        # Search, by name or by what is measured.
        c.eval("document.querySelector('[data-act=search]').click(); return 1"); time.sleep(0.15)
        type_text(c, ".ru-search-in", "speed")
        found = [d for d, _ in c.eval(SHOWN_JS)]
        check("speed" in found and len(found) <= 3, f"searching 'speed' finds Speed ({found})")
        type_text(c, ".ru-search-in", "zzqx")
        check(c.eval(SHOWN_JS) == [] and "No category matches" in c.eval("return document.querySelector('.ru-empty').textContent"), "a search that finds nothing says so")
        contrast(c, "empty search")
        type_text(c, ".ru-search-in", "")
        check(len(c.eval(CARDS_JS)) == len(DECKS), "clearing the search brings every category back")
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
        medal = c.eval("const m=document.querySelector('.ru-region:not(.ru-quickrow) [data-deck=height] .ru-medal'); return m && [m.dataset.m, m.textContent]")
        check(medal is not None and medal[0] == "bronze" and int(medal[1]) >= 5, f"the Height card shows its bronze medal ({medal})")
        # Since Round 10 there is no For you (his note): each subject's row leads with every category at once, the easiest next.
        row = c.eval("return [...document.querySelectorAll('.ru-subjrow .ru-cat')].map(b => b.dataset.deck || b.dataset.act)")
        check(row[:1] == ["mix"], f"the row under the tabs leads with every category at once {row[:3]}")
        c.eval("document.querySelector('.ru-region:not(.ru-quickrow) [data-deck=height]').scrollIntoView({block: 'center'}); return 1"); time.sleep(0.3)
        shot(c, "phone-hub-medal.png"); contrast(c, "categories with a medal")
        pill = c.eval("return (document.querySelector('.ru-streakpill')||{}).textContent || ''")
        check(pill.strip().isdigit(), f"the pill at the top is the streak ({pill!r})")
        # Leaving mid-game keeps what you earned: 5 in a row on Speed, then Exit.
        start(c, "speed")
        for _ in range(6):
            st = state(c)
            vals = [VALUE[t_["id"]] for t_ in st["line"]]
            do_move(c, "tap", sum(1 for v in vals if v < VALUE[st["hand"]])); wait_ready(c)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(ru_state(c) == "home", "Exit from a game goes back home")
        kept = c.eval("const m=document.querySelector('.ru-region:not(.ru-quickrow) [data-deck=speed] .ru-medal'); return m && [m.dataset.m, m.textContent]")
        check(kept is not None and kept[0] == "bronze", f"Exit mid-game keeps the medal and the streak ({kept})")
        # Bests belong to a way: in Rush, Height has none yet.
        tap(c, ".ru-way[data-way=rush]")
        check(not c.eval("return !!document.querySelector('.ru-region:not(.ru-quickrow) [data-deck=height] .ru-medal')"), "bests belong to a way to play: none for Height in Rush yet")
        tap(c, ".ru-way[data-way=classic]")
        # Medals are per difficulty: on Hard, Height has none yet.
        pick_level(c, "hard")
        check(not c.eval("return !!document.querySelector('.ru-region:not(.ru-quickrow) [data-deck=height] .ru-medal')"), "medals belong to a difficulty: none on Hard yet")
        check("Hard" in c.eval("return document.querySelector('[data-act=level]').textContent"), "the difficulty button says the level it plays at")

def desktop_home():
    with Chrome(1280, 800) as c:
        c.resize(1280, 840); fresh(c)   # a computer screen, with the browser's own bars taken off
        play_on_screen(c, "desktop home")
        bar = c.eval("const r = document.querySelector('.ru-tabs').getBoundingClientRect(); return [r.left, r.right, r.bottom, innerWidth, innerHeight]")
        check(bar[0] == 0 and bar[1] < 260 and bar[2] >= bar[4] - 1, f"on a computer the menu runs down the left {bar}")
        cols = c.eval("return new Set([...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].map(b => Math.round(b.getBoundingClientRect().left))).size")
        check(cols >= 4, f"on a computer the categories sit four or more to a row ({cols} columns)")
        shown = c.eval("return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].filter(b => b.getBoundingClientRect().width).length")
        check(shown == len(DECKS), f"on a computer every category shows, nothing to open ({shown} of {len(DECKS)})")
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
        check(tabs == ["Play", "Learned", "Friends", "You"], f"four tabs along the bottom {tabs}")
        check(c.eval("return document.querySelector('.ru-tab[aria-current=page]').dataset.tab") == "play", "Play is the current tab at home")
        start(c, "price")
        place_right(c); place_right(c); place_wrong(c); place_wrong(c)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        tap(c, "[data-tab=you]")
        check(ru_state(c) == "you", "the You tab opens your numbers")
        boxes = c.eval("return [...document.querySelectorAll('.ru-ystat')].map(b => b.querySelector('b').textContent + ' ' + b.querySelector('span').textContent)")
        check(boxes[:3] == ["1 game played", "4 tiles placed", "50% placed right"], f"You counts the game as it was played {boxes}")
        best = c.eval("return [document.querySelector('.ru-minilevels [aria-checked=true]').textContent, document.querySelector('.ru-bests .row .v').textContent]")
        check(best == ["Medium", "2"], f"the best in a row is shown at the level chosen ({best!r})")
        case = c.eval("return [document.querySelectorAll('.ru-case-item').length, document.querySelector('.ru-case-item[data-deck=price] .md i') && document.querySelector('.ru-case-item[data-deck=price] .md i').textContent]")
        check(case[0] == len(DECKS) and case[1] == "2", f"the medal case holds every category, with Price's best ({case})")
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
        check("goes at the top" in c.eval("return (document.querySelector('.ru-hints-card')||{}).textContent || ''"), "How to play opens from Settings")
        contrast(c, "rules from settings")
        key(c, "Escape"); time.sleep(0.1)
        tap(c, "[data-act=about]")
        about = c.eval("return (document.querySelector('.ru-about')||{}).textContent || ''")
        check("Wikipedia" in about and f"{len(DECKS)} categories" in about and "report it" in about, f"About says where the numbers come from ({about[:60]!r})")
        contrast(c, "about")
        tap(c, ".ru-about [data-act=close]")
        check(not c.eval("return !!document.querySelector('.ru-about')"), "Close shuts About")
        # Reset: asks first; Cancel keeps everything; Delete keeps only the settings.
        c.eval("""localStorage.setItem('rankup:rankup:level', '"hard"'); return 1""")
        tap(c, "[data-act=reset]")
        check(c.eval("return document.activeElement && document.activeElement.dataset.act") == "reset-no", "the safe choice, Cancel, has the focus")
        contrast(c, "reset question"); shot(c, "phone-reset.png")
        tap(c, "[data-act=reset-no]")
        check(c.eval("return !!localStorage.getItem('rankup:rankup:stats')"), "Cancel keeps your progress")
        tap(c, "[data-act=reset]"); tap(c, "[data-act=reset-yes]")
        left = c.eval("return Object.keys(localStorage).filter(k => k.startsWith('rankup:rankup:')).map(k => k.slice(14)).sort()")
        check(set(left) <= {"theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level"} and "level" in left, f"Delete clears progress but keeps settings {left}")
        check(ru_state(c) == "home" and c.eval("return (document.querySelector('.ru-streakpill')||{}).textContent") == "0", "after a reset the streak is back to 0")

def phone_archive():
    """Past trivia: every day from the first, each the same for everyone; a past
    day plays like the day itself but doesn't count towards days in a row."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        tap(c, ".ru-tab[data-tab=you]"); time.sleep(0.2)
        tap(c, "[data-act=archive]")
        check(ru_state(c) == "archive", "Past trivia opens from You")
        rows = c.eval("return [...document.querySelectorAll('.ru-arow')].map(r => [r.dataset.day, r.querySelector('.tx b').textContent, r.querySelector('.no').textContent])")
        # Worked out here, independently: which category each day's puzzle is.
        expect = c.eval("""const E = window.RankUpEngine;
          return fetch('dist/decks.json').then(r => r.json()).then(all => {
            const out = [];
            for (let t = Date.parse(E.utcDay() + 'T00:00:00Z') - 864e5; t >= Date.parse('2026-11-01T00:00:00Z'); t -= 864e5) {
              const day = new Date(t).toISOString().slice(0, 10);
              // A category counts from the day it was added ("since") and leaves on "dailyUntil": past days never change.
              const ds = all.decks.filter(d => (!d.since || d.since <= day) && (!d.dailyUntil || day <= d.dailyUntil)).sort((a, b) => a.id < b.id ? -1 : 1);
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
        k = 0
        while True:
            st = state(c)
            if st["over"] or not st["hand"]: break
            place_right(c); k += 1
        time.sleep(0.6)
        check(k == 8 and "8 of 8" in c.eval("return document.querySelector('#ru-end-title').textContent"), f"a past puzzle is 8 tiles ({k})")
        check(not c.eval("return !!document.querySelector('.ru-next')") and c.eval("return !!document.querySelector('.ru-panel [data-act=archive]')"), "its end offers Past trivia, not a countdown to the next one")
        check(c.eval("return localStorage.getItem('rankup:rankup:dailyDays')") is None, "a past day doesn't count towards days in a row")
        tap(c, ".ru-panel [data-act=archive]")
        done = c.eval("const r = document.querySelector(" + json.dumps(f".ru-arow[data-day='{day}']") + "); return [r.classList.contains('done'), r.textContent]")
        check(done[0] and "8 of 8" in done[1], f"the row then shows the result ({done[1]!r})")
        check(c.eval("return !!document.querySelector('.ru-arow:not(.done)')"), "the other days are still there to play")

def tiles_now(c):
    return [t_["id"] for t_ in state(c)["line"]]

def phone_carry():
    """Close the page midway, come back, carry on: the same tiles, the same next
    tile, the same hearts. Normal games and World Tours."""
    with phone_c() as c:
        touch_on(c); fresh(c)
        check(not c.eval("return !!document.querySelector('.ru-carry')"), "no unfinished game to begin with")
        start(c, "price")
        place_right(c); place_wrong(c); place_right(c)
        before = state(c)
        streak = c.eval("return document.querySelector('.ru-streak').textContent")
        c.goto(BASE, settle=0.6); wait_ready(c)   # the page is closed and opened again
        card = c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''")
        check("Price" in card and "3 tiles placed" in card and "2 hearts left" in card, f"home offers the unfinished game ({card!r})")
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
        # A World Tour, left in the middle of a stop.
        tap(c, ".ru-mix"); wait_ready(c)
        tap(c, "[data-act=go]")
        for _ in range(5): place_right(c)
        time.sleep(0.6)
        stop2 = c.eval("return document.querySelector('#ru-stop-title').textContent")
        tap(c, "[data-act=go]")
        place_right(c); place_wrong(c)
        before = state(c)
        right = c.eval("return document.querySelector('.ru-streak').textContent")
        c.goto(BASE, settle=0.6); wait_ready(c)
        card = c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''")
        check("World Tour, stop 2 of 8" in card and "6 tiles right" in card, f"home offers the unfinished tour ({card!r})")
        tap(c, "[data-act=carry]"); wait_ready(c)
        after = state(c)
        check(tiles_now(c) == [t_["id"] for t_ in before["line"]] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"],
              "the tour carries on at the same stop: same tiles, next tile and hearts")
        check(c.eval("return document.querySelector('.ru-streak').textContent") == right and stop2.endswith(c.eval("return document.querySelector('.ru-title').textContent")),
              f"with the same count ({right}) at the same stop ({stop2})")
        for _ in range(3): place_right(c)
        time.sleep(0.6)
        stop3 = c.eval("return document.querySelector('#ru-stop-title').textContent")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check("stop 3 of 8" in c.eval("return (document.querySelector('.ru-carry')||{}).textContent || ''"), "between stops, it carries on at the next one")
        tap(c, "[data-act=carry]"); wait_ready(c)
        check(c.eval("return (document.querySelector('#ru-stop-title')||{}).textContent") == stop3, f"with that stop's card ({stop3})")
        tap(c, "[data-act=go]")
        check(state(c)["hearts"] == 2, f"hearts still carried from stop 2 ({state(c)['hearts']})")

def phone_report():
    """Report a mistake: say what's wrong, and the player's own email app opens with
    the report written. Nothing is sent by the game."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        place_right(c); time.sleep(0.3)
        tile = state(c)["line"][-1]["id"]
        c.eval("document.querySelector(" + json.dumps('.ru-tile[data-id="' + tile + '"]') + ").click(); return 1"); time.sleep(0.3)
        check(c.eval("return !!document.querySelector('.ru-detail [data-act=report]')"), "each tile's details offer Report a mistake")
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
            check(len(c.eval(CARDS_JS)) == len(DECKS), "every category is there offline")
            start(c, "price"); place_right(c)
            check(len(state(c)["line"]) == 2, "and a game plays offline")
            c.goto(f"http://127.0.0.1:{port}/?c=x", settle=1.2)
            check(c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : 'no game'") == "home", "a link with something after the address opens offline too")
    finally:
        server.kill()
        try: os.remove(probe)
        except OSError: pass

def phone_levels():
    with phone_c() as c:
        touch_on(c); fresh(c)
        check(level_now(c) == "normal", "Medium is chosen by default")
        shot(c, "phone-home-levels.png"); contrast(c, "home with levels")
        check(c.eval("return document.querySelector('.ru-level[aria-checked=true] b').textContent") == "Medium", "the middle level is called Medium")
        for lvl, hearts, most, word in (("easy", 3, 1, "Well known"), ("hard", 3, 3, "Obscure"), ("normal", 3, 2, "Lesser known")):
            pick_level(c, lvl)
            check(word == c.eval(f"return document.querySelector('.ru-level[data-level={lvl}] small').textContent"), f"{lvl}: its button says what it deals")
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
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        pick_level(c, "hard")
        c.goto(BASE, settle=0.8); wait_ready(c)
        check(level_now(c) == "hard", "the level is remembered after a reload")
        to_home(c); c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c)
        first = state(c)
        check(all(KNOWN[t["id"]] <= 2 for t in first["line"]) and KNOWN[first["hand"]] <= 2, "the daily deals Medium's cards even when the player has chosen Hard")

FIT_JS = """
  const out = { overV: [], overL: [], smallest: 99, total: 0 };
  return fetch('dist/decks.json').then(r => r.json()).then(all => {
    const E = window.RankUpEngine, R = window.RankUp;
    const v = document.querySelector('.ru-tile .v'), l = document.querySelector('.ru-tile .l');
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
      });
    }
    return out;
  });
"""

def fits():
    """Every number and name in every deck, measured on the real tile at each screen size."""
    for name, w, h, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h, mobile=mob) as c:
            fresh(c); start(c, "price"); time.sleep(0.5)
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
  const R = e => e.getBoundingClientRect();
  const a = R(document.querySelector('.ru-brand')), p = document.querySelector('.ru-streakpill');
  // On a computer the streak sits in its panel beside today's puzzle, and the pill is not shown.
  if (!p || !R(p).width) return { oneRow: true, clear: true, fits: a.right <= innerWidth - 4, panel: !!document.querySelector('.ru-spanel') && R(document.querySelector('.ru-spanel')).width > 0 };
  const b = R(p);
  return { oneRow: Math.abs((a.top + a.bottom) - (b.top + b.bottom)) < 12, clear: a.right <= b.left + 0.5, fits: b.right <= innerWidth - 4 };
"""
BAR_JS = """
  const bar = document.querySelector('.ru-bar'), kids = [...bar.children].filter(k => getComputedStyle(k).display !== 'none').map(k => k.getBoundingClientRect());
  const row = kids.every(k => Math.abs((k.top + k.bottom) - (kids[0].top + kids[0].bottom)) < 8);
  const clash = kids.some((k, i) => kids.slice(i + 1).some(o => k.left < o.right - 1 && o.left < k.right - 1 && k.top < o.bottom - 1 && o.top < k.bottom - 1));
  return { row, clash, fits: bar.scrollWidth <= bar.clientWidth + 1 && kids.every(k => k.right <= innerWidth), height: bar.getBoundingClientRect().height };
"""

def header():
    """The headers stay tidy and the difficulty buttons are usable, at every screen size, in the words we use."""
    for name, w, h_, mob in (("phone 390", 390, 844, True), ("phone 320", 320, 640, True), ("desktop 1280", 1280, 800, False)):
        with Chrome(w, h_, mobile=mob) as c:
            if mob: touch_on(c)
            fresh(c)
            r = c.eval(HEADER_JS)
            check(r["oneRow"] and r["clear"] and r["fits"] and r.get("panel", True), f"{name}: the logo and the streak share one clear row (on a computer the streak is its own panel) {r}")
            for lvl in ("easy", "hard", "normal"): pick_level(c, lvl)
            shot(c, "menu-" + name.replace(" ", "-") + ".png"); contrast(c, name + " difficulty")
            text = c.eval("return document.querySelector('.ru').innerText")
            check("Normal" not in text, f"{name}: the word Normal is gone from the home page")
            # The longest name in the game, in the game's one header row.
            start(c, "followers")
            b = c.eval(BAR_JS)
            check(b["fits"] and not b["clash"], f"{name}: the game's header fits with the longest category name {b}")
            if mob: check(b["row"] and b["height"] <= 50, f"{name}: the game's header is one row {b}")

def truth_of(c):
    st = state(c)
    vals = [VALUE[t_["id"]] for t_ in st["line"]]
    return sum(1 for v in vals if v < VALUE[st["hand"]]), len(vals), st

def place_right(c):
    j, _, _ = truth_of(c)
    do_move(c, "tap", j); wait_ready(c); time.sleep(0.1)

def place_wrong(c):
    j, n, _ = truth_of(c)
    do_move(c, "tap", 0 if j else n); wait_ready(c); time.sleep(0.1)

def tap_at(c, selector):
    home_first(c, selector)
    x, y = center(c, selector); click(c, x, y); time.sleep(0.15)

def stars_of(c):
    return c.eval("return JSON.parse(localStorage.getItem('rankup:rankup:stars') || '0')")

def phone_learning():
    """The reveal line, the notebook, practice, and missed tiles coming back."""
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        place_right(c)
        fact = c.eval("return (document.querySelector('.ru-bubble')||{}).textContent || ''")
        st = state(c); ids = [t_["id"] for t_ in st["line"]]
        check((" times " in fact or "Just" in fact or " above " in fact or " below " in fact), f"each reveal says how the tile compares, in the bubble beside it ({fact!r})")
        contrast(c, "reveal bubble"); shot(c, "phone-fact.png")
        through = c.eval("""const r = document.querySelector('.ru-bubble').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return !e || !e.closest('.ru-bubble')""")
        check(through, "the bubble never stands between a finger and a space: taps go through it")
        hx, hy = center(c, ".ru-hand")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}]); time.sleep(0.05)
        check(not c.eval("const b = document.querySelector('.ru-bubble'); return !!b && !b.classList.contains('out')"), "the bubble goes when you pick up the next tile")
        c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.4)
        # The numbers in the line are right: worked out against the deck, in every kind of category.
        for deck in ("price", "founded", "temperature", "elevation", "duration"):
            c.goto(BASE, settle=0.3); wait_ready(c); start(c, deck)
            place_right(c)
            f2 = c.eval("return (document.querySelector('.ru-bubble b') || {}).textContent || ''")
            line = [t_["id"] for t_ in state(c)["line"]]
            check(bool(f2), f"{deck}: compares ({f2!r})")
            if deck == "founded": check(" year" in f2 and ("after" in f2 or "before" in f2), f"years compare in years ({f2!r})")
            if deck == "temperature": check("×" not in f2, f"temperatures compare by the gap, not by times ({f2!r})")
            if deck == "price":
                vals = sorted(VALUE[i] for i in line)
                if len(vals) == 2 and vals[0] > 0 and "×" in f2:
                    r = float(f2.split("×")[0].replace(",", "")) if "×" in f2 and f2[0].isdigit() else float(f2.split(" is ")[1].split("×")[0].replace(",", ""))
                    check(abs(r - vals[1] / vals[0]) / (vals[1] / vals[0]) < 0.06, f"the comparison is the real ratio ({f2!r} vs {vals[1] / vals[0]:.2f})")
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        # Miss one: it goes in the notebook, and the home page says so.
        fresh(c); start(c, "price")
        for _ in range(2): place_right(c)
        st = state(c); missed = st["hand"]; place_wrong(c)
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        check(c.eval("return (document.querySelector('.ru-note-count')||{}).textContent") == "1", "the Learned tab shows one tile to practise")
        tap(c, "[data-tab=learned]")
        check(c.eval("return document.querySelector('.ru').dataset.state") == "notes", "the notebook opens")
        row = c.eval(f"return (document.querySelector('[data-note=\\\"{missed}\\\"]')||{{}}).textContent || ''")
        check("You put it" in row, f"the notebook lists the missed tile and what you did ({row!r})")
        no_sideways(c, "notebook"); contrast(c, "notebook"); shot(c, "phone-notebook.png")
        c.eval("document.querySelector('.ru-nrow').click(); return 1"); time.sleep(0.2)
        check(c.eval("return !!document.querySelector('.ru-detail')"), "a notebook tile opens its details")
        key(c, "Escape"); time.sleep(0.1)
        # Practise it: one tile, right, and it moves to Got it.
        tap_at(c, "[data-practise]"); wait_ready(c)
        st = state(c)
        check(st["hand"] == missed, f"practice deals the missed tile ({st['hand']} vs {missed})")
        check(not c.eval("return !!document.querySelector('.ru-tools')"), "no stars in practice")
        place_right(c); time.sleep(0.9)
        check(c.eval("return document.querySelector('#ru-end-title').textContent") == "1 of 1", "practice ends with a score")
        shot(c, "phone-practice-end.png")
        tap_at(c, "[data-act=notebook-back]")
        tabs = c.eval("return [...document.querySelectorAll('.ru-ntabs button')].map(b => b.textContent)")
        check(tabs == ["To practise (0)", "Got it (1)"], f"a practised tile moves to Got it {tabs}")
        tap(c, "[data-tab=play]")
        check(not c.eval("return !!document.querySelector('.ru-note-count')"), "nothing left to practise on the home page")
        # A missed tile comes back a couple of games later, with a tag.
        c.eval(f"""localStorage.setItem('rankup:rankup:notes', JSON.stringify({{{json.dumps(missed)}: {{d:'price', m:1, at:0, ok:false, w:''}}}}));
          localStorage.setItem('rankup:rankup:plays:price', '4'); return 1""")
        c.goto(BASE, settle=0.4); wait_ready(c); start(c, "price")
        tagged = False
        for _ in range(25):
            st = state(c)
            if not st["hand"] or st["over"]: break
            if st["hand"] == missed:
                tagged = c.eval("return !!document.querySelector('.ru-hand .ru-tag')")
                shot(c, "phone-missed-tag.png")
                break
            place_right(c)
        check(tagged, "a missed tile comes back a few games later, tagged")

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
        played = [state(c)["line"][0]["id"]]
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
        c.eval("localStorage.clear(); localStorage.setItem('rankup:rankup:hintsSeen','true'); localStorage.setItem('rankup:rankup:stars','3'); return 1")
        c.goto(link, settle=0.5); t0 = time.time()
        while time.time() - t0 < 6 and not c.eval("return !!document.querySelector('[data-act=accept]')"): time.sleep(0.1)
        title = c.eval("return (document.querySelector('#ru-chal-title')||{}).textContent || ''")
        check(title == "Can you beat 4?", f"the friend sees the score to beat ({title!r})")
        check("?c=" not in c.eval("return location.href"), "the link is tidied from the address, so a reload doesn't restart it")
        contrast(c, "challenge card"); shot(c, "phone-challenge.png")
        tap_at(c, "[data-act=accept]"); wait_ready(c)
        st = state(c)
        check(st["line"][0]["id"] == played[0], "the friend starts from the same tile")
        check(not c.eval("return !!document.querySelector('.ru-tools')"), "no stars in a challenge, even with stars saved")
        got = [st["line"][0]["id"]]
        for _ in range(len(played) - 1):
            got.append(state(c)["hand"]); place_right(c)
        check(got == played, f"the friend gets the same tiles in the same order")
        for _ in range(3):
            st = state(c)
            if st["over"] or not st["hand"]: break
            place_wrong(c)
        time.sleep(0.9)
        sub = c.eval("return document.querySelector('.ru-end-sub').textContent")
        check("You beat your friend's 4" in sub, f"the end says who won ({sub!r})")
        check(c.eval("return document.querySelector('[data-act=share]').textContent") == "Challenge back", "the friend can challenge back")
        back = share_text(c)
        check("?c=" in back and back != text, "challenging back makes a new link")
        shot(c, "phone-challenge-end.png")
        check(not c.eval("return localStorage.getItem('rankup:rankup:best:normal:calories')"), "a friend's tiles earn no medal")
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
        check("World Tour" in c.eval("return document.querySelector('.ru-mix').textContent"), "the home page offers World Tour (Classic, every category at once)")
        tap_at(c, ".ru-mix"); wait_ready(c)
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
        check(any(r.startswith("World Tour") and r.endswith("39") for r in best), f"You shows the tour's best ({best!r})")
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
        play(c, "price", "drag", 8 if QUICK else 16, "desktop", random.Random(11))
        shot(c, "desktop-game.png"); contrast(c, "desktop game"); no_sideways(c, "desktop game")

def never_stuck():
    """A lifted tile never stays held with no button or finger on it (his report, 7 Nov
    2026: the tile stuck to the cursor and the game froze). The release can reach the
    page anywhere or not at all; the window can lose focus; and a tile touching the path
    takes a space."""
    LINE = "return document.querySelectorAll('.ru-tile').length"
    # (A game that just ended leaves its last card faded in the tray: that is not a held tile.)
    HELD = "return !!document.querySelector('.ru-hold') || (!!document.querySelector('.ru-hand.lifted') && document.querySelector('.ru').dataset.state !== 'over')"
    FOCUS = "return document.querySelector('.ru').dataset.focus"
    def board_mid(c):
        b = c.eval("const r=document.querySelector('.ru-board').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]")
        return b, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    def lift_to(c, tx, ty):
        steady_hand(c)
        hx, hy = center(c, ".ru-hand")
        mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
        for i in range(1, 11): mouse(c, "mouseMoved", hx + (tx - hx) * i / 10, hy + (ty - hy) * i / 10); time.sleep(0.016)
        time.sleep(0.05)
        return hx, hy
    def ensure(c):
        """A game with a tile in hand (three wrong drops end a game)."""
        if state(c)["over"] or not state(c)["hand"]:
            c.eval("const a=document.querySelector('[data-act=again]'); if (a) a.click(); return 1"); wait_ready(c)
        settle_hand(c)
        return board_mid(c)
    def settled(c, before, placed, what):
        wait_ready(c); time.sleep(0.5)
        n = c.eval(LINE)
        check(not c.eval(HELD), f"{what}: nothing is left held")
        check(n == before + (1 if placed else 0), f"{what}: the tile {'lands' if placed else 'goes back'} ({before} -> {n} tiles)")
    for w, h in ((1000, 570), (1280, 800)):
        with Chrome(w, h) as c:
            fresh(c); start(c, "price")
            b, mx, my = ensure(c)
            # 1. The page loses hold of the pointer mid-drag; the button comes up over the path.
            n = c.eval(LINE); lift_to(c, mx, my)
            check(c.eval(FOCUS) != "", f"{w}: over the path, a space is open")
            c.eval("document.querySelector('.ru-tray').releasePointerCapture(1); return 1")
            mouse(c, "mouseReleased", mx, my, 0)
            settled(c, n, True, f"{w}: release after the page lost hold of the pointer")
            # 2. The release never arrives: the next thing is a move with no button down.
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, mx, my)
            c.eval(f"""document.body.dispatchEvent(new PointerEvent('pointermove', {{pointerId: 1, pointerType: 'mouse', isPrimary: true,
              buttons: 0, clientX: {mx}, clientY: {my - 20}, bubbles: true}})); return 1""")
            settled(c, n, True, f"{w}: a move with the button already up drops the tile")
            mouse(c, "mouseReleased", mx, my - 20, 0); time.sleep(0.2)
            # 3. The window loses focus mid-drag (another app, a screenshot, a call).
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, mx, my)
            c.eval("window.dispatchEvent(new Event('blur')); return 1")
            settled(c, n, False, f"{w}: the window losing focus mid-drag")
            mouse(c, "mouseReleased", mx, my, 0); time.sleep(0.3)
            check(c.eval(LINE) == n and not c.eval(HELD), f"{w}: the button coming up later changes nothing")
            # 4. Let go beyond the right edge of the window: back to the tray, not onto the path.
            b, mx, my = ensure(c); n = c.eval(LINE); lift_to(c, w + 40, my)
            mouse(c, "mouseReleased", w + 40, my, 0)
            settled(c, n, False, f"{w}: let go off the right edge of the window")
            # 5. The tile hangs on the pointer: its edge over the path opens a space; clear of it, none.
            b, mx, my = ensure(c)
            hx, hy = center(c, ".ru-hand")
            mouse(c, "mouseMoved", hx, hy, 0); mouse(c, "mousePressed", hx, hy)
            half = c.eval("return document.querySelector('.ru-hold').getBoundingClientRect().width / 2")
            for x in (hx - 30, b[2] + half + 14):
                mouse(c, "mouseMoved", x, my); time.sleep(0.05)
            check(c.eval(FOCUS) == "", f"{w}: a tile wholly clear of the path opens no space")
            mouse(c, "mouseMoved", b[2] + half - 10, my); time.sleep(0.08)
            check(c.eval(FOCUS) != "", f"{w}: a tile whose edge is over the path opens a space")
            n = c.eval(LINE)
            mouse(c, "mouseReleased", b[2] + half - 10, my, 0)
            settled(c, n, True, f"{w}: let go with the tile's edge over the path")
            # 6. And the game still plays normally afterwards.
            c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
            play(c, "price", "drag", 3, f"{w} after the stuck checks", random.Random(w))
    with phone_c() as c:
        touch_on(c); fresh(c); start(c, "price")
        for what, interrupt in (("the window losing focus", "window.dispatchEvent(new Event('blur'))"),
                                ("the page being hidden", "Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden")):
            settle_hand(c)
            n = c.eval(LINE); hx, hy = center(c, ".ru-hand")
            c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
            check(seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 5) is not None, f"phone, {what}: the finger reaches a space")
            c.eval(interrupt + "; return 1")
            settled(c, n, False, f"phone, {what} mid-drag")
            c.send("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[]); time.sleep(0.3)
            check(c.eval(LINE) == n and not c.eval(HELD), f"phone, {what}: lifting the finger later changes nothing")
        # A cancelled touch (the phone took the gesture) puts the tile back, and the next drag works.
        settle_hand(c)
        n = c.eval(LINE); hx, hy = center(c, ".ru-hand")
        c.send("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": hx, "y": hy}])
        seek(c, 1, lambda x, y: c.send("Input.dispatchTouchEvent", type="touchMove", touchPoints=[{"x": x, "y": y}]), hx, hy - 8, 0, 5)
        c.send("Input.dispatchTouchEvent", type="touchCancel", touchPoints=[])
        settled(c, n, False, "phone, a cancelled touch")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c)
        play(c, "price", "touch", 3, "phone after the stuck checks", random.Random(9))

def desktop_tap_keys():
    with Chrome(1280, 800) as c:
        fresh(c); play(c, "boxoffice", "tap", 5 if QUICK else 10, "desktop", random.Random(13))
        fresh(c); play(c, "depth", "keys", 5 if QUICK else 10, "desktop", random.Random(14))

def themes():
    with Chrome(390, 844, mobile=True) as c:
        c.send("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
        fresh(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "light", "light by default even when the device asks for dark")
        set_switch(c, "theme")
        c.goto(BASE, settle=0.6); wait_ready(c)
        check(c.eval("return document.querySelector('.ru').dataset.theme") == "dark", "Dark sticks after a reload")
        contrast(c, "home dark"); shot(c, "phone-home-dark.png")
        play(c, "price", "tap", 6, "dark", random.Random(3))
        contrast(c, "game dark"); shot(c, "phone-game-dark.png")
        c.eval("document.querySelector('.ru-tile').click(); return 1"); c.sleep(0.3); contrast(c, "details dark"); key(c, "Escape")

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
            deck = c.eval("return document.querySelector('.ru-today .sub').textContent")
            to_home(c); c.eval("document.querySelector('[data-play=daily]').click(); return 1"); wait_ready(c)
            first = state(c)["line"][0]["id"]
            seq = [first]
            k = 0
            if strategy == "random":
                # Leave after three moves: it picks up where it was, so it can't be
                # restarted knowing the answers.
                # One random move, then two right ones: three random moves can all be wrong
                # on some day's puzzle, and three wrong end the game (it did on 8 Nov 2026).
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
                check([t_["id"] for t_ in after["line"]] == [t_["id"] for t_ in before["line"]] and after["hand"] == before["hand"] and after["hearts"] == before["hearts"], "coming back to the daily: same tiles, same next tile, same hearts")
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
                check("8 of 8" in c.eval("return document.querySelector('#ru-end-title').textContent"), "a perfect daily scores 8 of 8")
                c.eval("document.querySelector('[data-act=home]').click(); return 1"); wait_ready(c)
                check(c.eval("return !document.querySelector('[data-play=daily]')"), "the daily can't be replayed the same day")
                check("8 of 8" in c.eval("return document.querySelector('.ru-today .sub').textContent"), "home shows today's result")
                shot(c, "phone-home-daily-done.png")
                # The busiest top of the home: today done and a game left midway, under Safari's bars:
                # the ways to play still show on the first screen.
                start(c, "speed"); place_right(c)
                c.eval("document.querySelector('[data-act=exit]').click(); return 1"); wait_ready(c); to_home(c)
                c.resize(390, 664, mobile=True); time.sleep(0.3)
                top = c.eval("const bar = document.querySelector('.ru-tabs').getBoundingClientRect().top, w = document.querySelector('.ru-ways').getBoundingClientRect(); return [Math.round(w.bottom), Math.round(bar)]")
                check(c.eval("return !!document.querySelector('.ru-carry')") and top[0] <= top[1], f"with today done and a game to carry on, the ways to play still show at 390 by 664 {top}")
                shot(c, "phone-home-tallest-664.png")
    decks = {d for _, d, _ in seqs}
    check(len(decks) == 1, f"everyone gets the same daily category {decks}")
    shortest = min(len(s) for _, _, s in seqs)
    check(all(s[:shortest] == seqs[0][2][:shortest] for _, _, s in seqs), "everyone gets the same daily tiles, whatever they answer")

def worlds():
    """His picks (9 Nov 2026): the mode you choose is the colour of the whole app; the rule of the mode is the
    biggest words on the home; difficulty sits between the logo and the streak; every category has its own look."""
    LINES = {"classic": "Three mistakes and you're out", "rush": "How many in 60 seconds?", "tot": "Pick the higher one till you miss"}
    page_colour = "return getComputedStyle(document.querySelector('.ru')).getPropertyValue('--ru-page').trim()"
    def set_way(c, way, theme="light"):
        c.eval(f"""localStorage.setItem('rankup:rankup:way', JSON.stringify('{way}')); localStorage.setItem('rankup:rankup:theme', JSON.stringify('{theme}')); location.reload(); return 1""")
        time.sleep(0.5)
        t0 = time.time()
        while time.time() - t0 < 8 and c.eval("const r=document.querySelector('.ru'); return r && r.dataset.state") != "home": time.sleep(0.1)
    with phone_c() as c:
        touch_on(c); fresh(c)
        seen = {}
        for theme in ("light", "dark"):
            for way in LINES:
                set_way(c, way, theme); what = f"{way} ({theme})"
                colour = c.eval(page_colour); seen[(theme, way)] = colour
                check(c.eval("return document.querySelector('.ru').dataset.mode") == way, f"{what}: the app wears the mode chosen")
                check(c.eval("return document.querySelector('meta[name=theme-color]').content") == colour, f"{what}: the phone's top bar is the world's colour")
                check(c.eval("return document.querySelector('.ru-herobig').textContent") == LINES[way], f"{what}: the rule is the big line")
                sizes = c.eval("return ['.ru-herobig', '.ru-herotop', '.ru-way .nm', '.ru-today h2', '.ru-brand'].map(q => parseFloat(getComputedStyle(document.querySelector(q)).fontSize))")
                check(sizes[0] == max(sizes), f"{what}: the rule is the biggest text on the home {sizes}")
                text = c.eval("return document.querySelector('.ru-hero').innerText")
                check("random" not in text.lower() and "new category" not in text.lower(), f"{what}: nothing about random categories in the hero")
                no_sideways(c, f"home {what}"); contrast(c, f"home {what}")
                shot(c, f"world-{way}-{theme}-home.png")
                # The other pages stay in the world.
                for tab in ("learned", "friends", "you"):
                    c.eval(f"document.querySelector('.ru-tab[data-tab={tab}]').click(); return 1"); time.sleep(0.2)
                    check(c.eval("return document.querySelector('.ru').dataset.mode") == way, f"{what}: {tab} is in the same world")
                    contrast(c, f"{tab} {what}")
                c.eval("document.querySelector('.ru-tab[data-tab=you] ').click(); return 1"); time.sleep(0.15)
                c.eval("document.querySelector('[data-act=settings]').click(); return 1"); time.sleep(0.2)
                contrast(c, f"settings {what}")
                c.eval("document.querySelector('[data-act=back]').click(); return 1"); time.sleep(0.15)
                to_home(c)
                # The mode's own game, in the mode's own world.
                c.eval("document.querySelector('.ru-region:not(.ru-quickrow) .ru-cat[data-deck=speed]').click(); return 1"); time.sleep(0.5)
                check(c.eval("return document.querySelector('.ru').dataset.mode") == way, f"{what}: its game is in the same world")
                check(c.eval(page_colour) == colour, f"{what}: the game is on the same colour")
                contrast(c, f"game {what}")
                shot(c, f"world-{way}-{theme}-game.png")
                if way == "tot":
                    white = c.eval("return [...document.querySelectorAll('.ru-x-pick')].map(b => getComputedStyle(b).backgroundColor)")
                    check(len(set(white)) == 1, f"{what}: Higher's two tiles look the same until you choose {white}")
                c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
        check(len(set(seen.values())) == 6, f"three worlds, light and dark, are all different colours {seen}")
        # Today's trivia and friends' challenges are Classic games, whatever mode is chosen.
        set_way(c, "rush")
        c.eval("document.querySelector('[data-play=daily]').click(); return 1"); time.sleep(0.5)
        check(c.eval("return document.querySelector('.ru').dataset.mode") == "classic", "Today's trivia is in Classic's world even with Rush chosen")
        c.eval("document.querySelector('[data-act=exit]').click(); return 1"); time.sleep(0.2)
        check(c.eval("return document.querySelector('.ru').dataset.mode") == "rush", "and home is back in Rush's")
        # Tapping a mode changes the whole page at once.
        before = c.eval(page_colour)
        tap(c, ".ru-way[data-way=tot]"); time.sleep(0.25)
        after = c.eval(page_colour)
        check(before != after and c.eval("return getComputedStyle(document.documentElement).backgroundColor") == c.eval("return getComputedStyle(document.querySelector('.ru')).backgroundColor"), f"tapping a mode turns the whole page ({before} to {after})")
        # Difficulty: between the logo and the streak, and it opens by the same pill.
        set_way(c, "classic")
        order = c.eval("return ['.ru-brand', '[data-act=level]', '.ru-streakpill'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.right, (r.top + r.bottom) / 2]; })")
        check(order[0][1] <= order[1][0] and order[1][1] <= order[2][0] and abs(order[0][2] - order[1][2]) < 3 and abs(order[1][2] - order[2][2]) < 3, f"difficulty sits between the logo and the streak {order}")
        tap(c, "[data-act=level]"); time.sleep(0.25)
        shot(c, "world-difficulty-open.png"); contrast(c, "difficulty open")
        boxes = c.eval("return (r => [r.left, r.right, innerWidth])(document.querySelector('.ru-lvlpop').getBoundingClientRect())")
        check(boxes[0] >= 0 and boxes[1] <= boxes[2], f"the difficulty menu is on the screen {boxes}")
        c.eval("document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1"); time.sleep(0.1)
        check(c.eval("return document.querySelector('.ru-lvl').dataset.open") == "false", "a tap anywhere else closes it")
        # Every category looks like itself.
        windows = c.eval("return [...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat .ru-win')].map(w => getComputedStyle(w).backgroundColor)")
        check(len(windows) == len(DECKS) and len(set(windows)) >= len(DECKS), f"all {len(DECKS)} categories have a colour of their own ({len(set(windows))} different)")
        frames = c.eval("return [...new Set([...document.querySelectorAll('.ru-region:not(.ru-quickrow) .ru-cat')].map(b => getComputedStyle(b).backgroundColor))]")
        check(frames == ["rgb(255, 255, 255)"], f"each is framed in white, so none blends with the next {frames}")
    with Chrome(1280, 860) as c:
        fresh(c)
        for way in LINES:
            set_way(c, way)
            contrast(c, f"computer home ({way})"); no_sideways(c, f"computer home ({way})")
            shot(c, f"world-{way}-desktop-home.png")
            r = c.eval("return ['.ru-railbrand', '.ru-level[data-level=easy]', '.ru-level[data-level=hard]'].map(q => (x => [x.left, x.right, x.top])(document.querySelector(q).getBoundingClientRect()))")
            check(r[0][1] <= r[1][0] and r[1][1] <= r[2][0] + 1, f"computer ({way}): difficulty sits in the page's top row, right of the logo {r}")
            c.eval("document.querySelector('.ru-region:not(.ru-quickrow) .ru-cat[data-deck=height]').click(); return 1"); time.sleep(0.5)
            contrast(c, f"computer game ({way})")
            shot(c, f"world-{way}-desktop-game.png")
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
