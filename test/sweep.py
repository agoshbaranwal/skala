"""Every language at every layout width: words broken in the middle, cut-off text, buttons covered or pushed off, text on text.
python3 test/sweep.py <port-offset> <lang> <lang> ...   Writes test/out/sw/<lang>.json and a screenshot of each screen with a finding.
SWEEP_W=1280 limits the widths. Run a few at once with different port offsets. Expected noise: the screen-reader text (ru-sr), the mode bar
passing over headings while scrolled, the tab bar over scrolled content, and tiles caught mid-slide; everything else is worth a look."""
import sys, os, json, time, subprocess, signal, atexit, re
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, REPO + "/tools")
import cdp as _cdp
_cdp.INIT_SCRIPT = "try { delete Document.prototype.startViewTransition; } catch (e) {}"
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT += TERMS_SEED
# Round 9's screens need answers from the server that a fresh database can't give (many players today, friends with a
# record): the page gets fixed answers for those two calls, the longest lines each language has to fit.
_cdp.INIT_SCRIPT += r"""; { const f = window.fetch, J = (v) => Promise.resolve(new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } }));
  window.fetch = (u, o) => {
    const s = String(u);
    if (s.includes('/rpc/daily_standing')) return J(window.__standMode === 'good' ? { players: 50, below: 49, atOrBelow: 49, most: 3, spread: {} } : { players: 50, below: 0, atOrBelow: 40, most: 2, spread: {} });
    if (s.includes('/rpc/friends_today')) return J([{ name: 'Christopher', key: 'k1', won: 12, lost: 10, played: true, codes: [] }, { name: 'Alexandra', key: 'k2', won: 3, lost: 5, played: false, codes: [] }, { name: 'Asha', key: 'k3', won: 0, lost: 1, played: false, codes: [] }]);
    return f(u, o);
  }; }"""
ONLY = os.environ.get("SWEEP_ONLY", "")  # "round9": only Round 9's screens
from cdp import Chrome
HERE = REPO + "/test/out"; os.makedirs(HERE + "/sw", exist_ok=True)
off = int(sys.argv[1]); LANGS = sys.argv[2:] or "en es pt fr de it nl ru tr id ja ko zh".split()
G, C = 5500 + off * 2, 5501 + off * 2
env = dict(os.environ, DEV_DB="triviw_sw%d" % off, DEV_GAME_PORT=str(G), DEV_CLOUD_PORT=str(C), DEV_BIND="127.0.0.1", DEV_COUNTS_KEY="x" * 40)
SRV = subprocess.Popen([sys.executable, REPO + "/tools/dev-cloud/server.py", "--fresh"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT, start_new_session=True)
atexit.register(lambda: os.killpg(SRV.pid, signal.SIGTERM))
time.sleep(3)
BASE = "http://127.0.0.1:%d/" % G
WIDTHS = [(320, 640), (360, 780), (430, 900), (768, 1024), (1024, 768), (1280, 860)]
if os.environ.get("SWEEP_W"): WIDTHS = [x for x in WIDTHS if str(x[0]) in os.environ["SWEEP_W"].split(",")]
LIVED = {"streak": {"n": 128, "last": None, "best": 130, "freezes": 1, "played": [], "frozen": []}, "recent": ["height", "price", "films"], "stats": {"games": 64, "tiles": 812, "right": 590, "since": "2026-10-01"}, "installNudge": "done", "fname": "Asha", "coach:demo:fastest": True, "coach:demo:survival": True, "coach:demo:groups": True}
DETECT = r"""return (() => {
  const out = [], vw = document.documentElement.clientWidth, vh = innerHeight;
  if (document.documentElement.scrollWidth > vw + 1) out.push(['page-wide', '', document.documentElement.scrollWidth + ' > ' + vw]);
  // Round 28: a program's empty value printed as words ("null" showed on Real or fake and Call it for a day).
  { const w = document.createTreeWalker(document.querySelector('.ru') || document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(); if (/^(null|undefined|NaN|\[object Object\])$/.test(t) || /\b(undefined|NaN)\b/.test(t)) out.push(['program-text', (n.parentElement && n.parentElement.className) || '', t.slice(0, 40)]); } }
  const sheet = [...document.querySelectorAll('.ru-sheet, .ru-hints-card, .ru-detail, .ru-panel, .ru-moment')].filter(e => e.getBoundingClientRect().width > 0).pop();
  const top = sheet || document.querySelector('.ru');
  const visible = (e) => { const b = e.getBoundingClientRect(); if (b.width < 1 || b.height < 1) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const label = (e) => (e.className && e.className.baseVal === undefined ? String(e.className).split(' ')[0] : e.tagName) + ':' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 34);
  // Words broken in the middle.
  const walker = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) { const n = walker.currentNode; if (n.textContent.trim() && n.parentElement && visible(n.parentElement) && !n.parentElement.closest('[aria-hidden=true],.ru-sr,svg,style,script')) texts.push(n); }
  for (const n of texts) {
    const lineH = parseFloat(getComputedStyle(n.parentElement).fontSize) * 0.6;
    const re = /[\p{L}\p{N}­]{4,}/gu; let m;
    while ((m = re.exec(n.textContent))) {
      if (/[぀-ヿ㐀-鿿]/.test(m[0])) continue;
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const tops = []; for (const b of r.getClientRects()) { if (b.width > 0.5 && !tops.some(t => Math.abs(t - b.top) < lineH)) tops.push(b.top); }
      if (tops.length > 1) out.push([getComputedStyle(n.parentElement).hyphens === 'auto' ? 'hyphenated' : 'word-broken', label(n.parentElement), m[0]]);
    }
  }
  // Cut-off text.
  for (const e of top.querySelectorAll('*')) {
    if (!visible(e) || e.closest('svg,[aria-hidden=true]')) continue;
    if (!e.childNodes.length || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) continue;
    const s = getComputedStyle(e);
    const clips = s.overflowX !== 'visible' || s.overflowY !== 'visible';
    if (clips && e.scrollWidth > e.clientWidth + 1) out.push(['cut-width', label(e), e.scrollWidth + ' > ' + e.clientWidth]);
    if (clips && e.scrollHeight > e.clientHeight + 2 && s.overflowY !== 'auto' && s.overflowY !== 'scroll') out.push(['cut-height', label(e), e.scrollHeight + ' > ' + e.clientHeight]);
  }
  // Buttons that can't be pressed, or spill.
  const scroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return p; } return null; };
  for (const e of top.querySelectorAll('button, a[href], input, [role=radio], [role=button]')) {
    if (!visible(e)) continue;
    const b = e.getBoundingClientRect();
    const sc = scroller(e);
    if (!sc && (b.left < -1 || b.right > vw + 1)) { out.push(['off-screen', label(e), Math.round(b.left) + '..' + Math.round(b.right)]); continue; }
    if (b.top < 0 || b.bottom > vh || b.left < 0 || b.right > vw) continue;
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, hit = document.elementFromPoint(cx, cy);
    if (hit && !e.contains(hit) && !hit.contains(e)) out.push(['covered', label(e), 'by ' + label(hit)]);
    if (e.scrollWidth > e.clientWidth + 1 && !['INPUT'].includes(e.tagName)) out.push(['button-spill', label(e), e.scrollWidth + ' > ' + e.clientWidth]);
  }
  // Text on top of other text.
  const boxes = [];
  for (const n of texts) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) boxes.push({ b, n }); }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j]; if (A.n === B.n) continue;
    const dx = Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left), dy = Math.min(A.b.bottom, B.b.bottom) - Math.max(A.b.top, B.b.top);
    if (dx > 3 && dy > Math.min(A.b.height, B.b.height) * 0.45) out.push(['text-on-text', label(A.n.parentElement), label(B.n.parentElement)]);
  }
  return out;
})()"""
def phone(w, hh):
    m = w < 768
    c = Chrome(w, hh, mobile=m, gpu=True); c.resize(w, hh, mobile=m, dpr=1 if w >= 768 else 2)
    if m: c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    return c
def boot(c, lang, extra=None, url=None):
    c.goto("about:blank", settle=.05); c.goto(BASE + "config.js", settle=.05)
    c.eval("localStorage.clear(); return 1")
    d = dict(LIVED, lang=lang); d.update(extra or {})
    for k, v in d.items(): c.eval("localStorage.setItem(%s,%s);return 1" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))))
    c.goto(url or BASE, settle=.1)
    t0 = time.time()
    while time.time() - t0 < 10 and c.eval("const r=document.querySelector('.ru');return !r||r.dataset.state==='loading'"): time.sleep(.05)
    c.eval("return document.fonts.ready.then(() => 1)"); time.sleep(.35)
def need(c, sel, name):
    """A screen the sweep is meant to look at must be on the page, or its clean result means nothing."""
    if not c.eval("return !!document.querySelector(%s)" % json.dumps(sel)): print("  MISSING", name, "(" + sel + ")", flush=True)
def click(c, sel, wait=.3):
    r = c.eval("const e=document.querySelector(%s);if(!e)return false;e.click();return true" % json.dumps(sel))
    time.sleep(wait); return r
def go(c, deck, way="classic", wait=.7):
    """A category the way a person reaches it (11 Nov 2026): All topics has every one; its sheet; the way; Play."""
    if c.eval("return document.querySelector('.ru').dataset.state") != "topics":
        c.eval("const b=document.querySelector('[data-act=topics]');if(b)b.click();return 1"); time.sleep(.25)
    click(c, ".ru-regions .ru-cat[data-deck=%s]" % deck, .35); click(c, ".ru-psway[data-way=%s]" % way, .1); click(c, ".ru-psplay", wait)
def gap(c, n=1, first=False):
    for i in range(n):
        c.eval("const g=[...document.querySelectorAll('.ru-gap')];if(g.length)g[%s].click();return 1" % ("0" if first else "g.length-1")); time.sleep(1.5)
for lang in LANGS:
    found = {}; t0 = time.time()
    for w, hh in WIDTHS:
        with phone(w, hh) as c:
            def scan(name):
                try: items = c.eval(DETECT)
                except Exception as e: items = [["detector-failed", name, repr(e)[:100]]]
                if items: found.setdefault("%d/%s" % (w, name), []).extend(items)
                if items or os.environ.get("SWEEP_SHOTS"): c.shot("%s/sw/%s-%d-%s.png" % (HERE, lang, w, name))  # SWEEP_SHOTS=1: every screen
            if ONLY != "round9":
                boot(c, lang); scan("home")
                c.eval("window.scrollTo(0, 500); return 1"); time.sleep(.15); scan("home-below"); c.eval("window.scrollTo(0,0);return 1")
                click(c, "[data-act=language]", .35); scan("language"); click(c, "[data-act=close]", .25)
                click(c, "[data-act=topics]", .35); need(c, ".ru-posters.all", "all-topics"); scan("all-topics")
                click(c, ".ru-poster[data-topic=World]", .35); need(c, ".ru-tgrid", "topic"); scan("topic")
                click(c, ".ru-tgrid .ru-cat", .4); need(c, ".ru-psheet", "sheet"); scan("sheet")
                click(c, ".ru-pslvl[data-level=hard]", .6); scan("sheet-hard"); click(c, ".ru-psheet [data-act=close]", .25)
                boot(c, lang); click(c, ".ru-hlist [data-act=together]", .35); scan("invite-sheet")
                click(c, "[data-act=switch]", .25); scan("pass-sheet"); click(c, "[data-act=close]", .25)
                # A started today and a carried game: the home's Continue buttons.
                click(c, "[data-play=daily]", .6); gap(c, 1); click(c, "[data-act=exit]", .5)
                go(c, "height"); scan("game"); gap(c, 2); scan("game-bubble")
                click(c, "[data-act=gear]", .35); scan("gear"); click(c, ".ru-sheet .ru-seg [data-v=hard]", .15); scan("gear-warn"); click(c, "[data-act=close]", .25)
                click(c, "[data-act=gear]", .35); click(c, ".ru-sheet [data-act=rules]", .3); scan("help"); c.eval("const b=document.querySelector('.ru-hints-card button');if(b)b.click();return 1"); time.sleep(.2)
                click(c, "[data-act=exit]", .5); time.sleep(.2); scan("home-continue")
                boot(c, lang); go(c, "price", "rush", .6); gap(c, 2); scan("rush-game")
                boot(c, lang); go(c, "calories", "rush", .6); scan("higher-game")
                boot(c, lang); go(c, "weight", "classic", .6)
                for i in range(4):
                    if c.eval("return document.querySelector('.ru').dataset.state") == "over": break
                    gap(c, 1, first=True)
                time.sleep(1.2); scan("moment"); c.eval("const m=document.querySelector('[data-act=moment-continue]');if(m)m.click();return 1"); time.sleep(.5); scan("end")
                boot(c, lang); click(c, ".ru-tab[data-tab=friends]", .25); scan("friends")
                click(c, ".ru-tab[data-tab=you]", .25); scan("you"); click(c, "[data-act=settings]", .25); scan("settings")
                boot(c, lang); click(c, ".ru-tab[data-tab=learned]", .25); scan("learned")
                boot(c, lang); click(c, ".ru-streakpill", .35); scan("streak")
                boot(c, lang); click(c, ".ru-hlist [data-act=together]", .3); click(c, "[data-act=send-invite]", 1.0); scan("room")
            # Round 9: a first visit (nothing asked since 11 Nov 2026), today's comparison (a good day and a hard one), the friends list, film mode.
            boot(c, lang, {"starter": True, "stats": {"games": 0, "tiles": 0, "right": 0, "since": "2026-11-10"}, "recent": []}); time.sleep(.6); need(c, ".ru-home", "first-visit"); scan("first-visit")
            for mode in ("hard", "good"):
                boot(c, lang); c.eval("window.__standMode = %s; return 1" % json.dumps(mode)); click(c, "[data-play=daily]", .7)
                for i in range(8):
                    if c.eval("return document.querySelector('.ru').dataset.state") == "over": break
                    gap(c, 1, first=True)
                time.sleep(1.2); c.eval("const m=document.querySelector('[data-act=moment-continue]');if(m)m.click();return 1"); time.sleep(1.0)
                need(c, ".ru-stand.hard .ru-standline" if mode == "hard" else ".ru-stand .ru-standchip", "daily-end-" + mode); scan("daily-end-" + mode)
            boot(c, lang); click(c, ".ru-tab[data-tab=friends]", 1.0); need(c, ".ru-friendlist:not([hidden]) .ru-poke", "friends-list"); scan("friends-list")
            boot(c, lang, {"film": True}); go(c, "calories", "rush"); need(c, ".ru[data-film=true] .ru-filmurl", "higher-film"); scan("higher-film")
    json.dump(found, open("%s/sw/%s.json" % (HERE, lang), "w"), ensure_ascii=False, indent=0)
    print(lang, sum(len(v) for v in found.values()), "findings", "%.0fs" % (time.time() - t0), flush=True)
