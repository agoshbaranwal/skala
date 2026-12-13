# The design audit (Round 28): every screen and every way to play, as a returning player and as a first-timer, on a phone
# and on a computer, with pictures on. Writes test/out/audit/<phone|desktop>/NN-name.png and a contact sheet per area.
#     TEST_DB=triviw_audit python3 tools/audit.py [phone|desktop]
# Headless, no tab. Nothing here changes the game; it only looks.
import sys, os, time, json, datetime as dt
sys.argv = ["final.py"] + sys.argv[1:]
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
ONLY = [a for a in sys.argv[1:] if a in ("phone", "desktop")] or ["phone", "desktop"]
MORE = "more" in sys.argv[1:]  # the second pass: the screens the first doesn't reach (writes to audit/<size>-more/)
today = dt.date.today(); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
now_ms = int(time.time() * 1000)
LIVED = {"streak": {"n": 12, "last": d(1), "best": 20, "freezes": 2, "played": [d(k) for k in range(1, 13)], "frozen": []},
         "recent": ["height", "boxoffice", "speed"], "best:normal:height": 16, "best:normal:speed": 11, "best:normal": 16,
         "rush2:best:normal:height": 19, "stats": {"games": 64, "tiles": 700, "right": 520, "since": d(30)},
         "installNudge": "done", "cookies": False, "hintsSeen": True, "fname": "Asha", "pics": True,
         "album": {"height": {str(i): 1 for i in range(1, 30)}}}
FRIENDS = [{"key": "k1", "name": "Riya", "won": 3, "lost": 2, "played": True}, {"key": "k2", "name": "Kabir", "won": 1, "lost": 4, "played": False},
           {"key": "k3", "name": "Meera", "won": 0, "lost": 0, "played": False}, {"key": "k4", "name": "Arjun", "won": 2, "lost": 0, "played": True}]
EXTRA_HISTORY = [  # what a returning player's History holds besides games alone: friend games, Know me, Call it
    {"t": now_ms - 3600e3, "m": "call", "q": "Who finishes highest in the league?", "cc": "abcd1234", "pts": 3, "most": 5},
    {"t": now_ms - 7200e3, "m": "quiz", "li": "food", "nm": "Riya", "s": 3, "of": 5, "qc": "q1234567"},
    {"t": now_ms - 86400e3, "m": "call", "q": "Which film makes the most on its opening weekend?", "cc": "efgh5678"},
]
ROOMS = [{"c": "ROOM1234", "m": "rush", "d": "height", "at": now_ms - 3600e3}, {"c": "ROOM5678", "m": "classic", "d": "boxoffice", "at": now_ms - 86400e3}]
PATCH = """const A = window.RankUp._.App.prototype; const F = %s;
  A.friendsToday = async function () { return F; }; A.friendsNow = async function () { return []; }; return 1""" % json.dumps(FRIENDS)

def chrome(size):
    if size == "phone":
        c = Chrome(390, 844, mobile=True); c.resize(390, 844, mobile=True, dpr=2)
        c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    else:
        c = Chrome(1440, 900, mobile=False); c.resize(1440, 900, dpr=1)
    return c

def run(size):
    out = os.path.join(REPO, "test", "out", "audit", size) + "/"; os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(out + f)
    n = [0]
    def shot(c, name, wait=0.5):
        time.sleep(wait); n[0] += 1; c.shot(out + "%02d-%s.png" % (n[0], name))
    def js(c, code):
        try: return c.eval(code)
        except Exception as e: print("  js:", name_of(code), repr(e)[:120]); return None
    def name_of(code): return code[:60].replace("\n", " ")
    def click(c, sel, wait=0.35):
        r = js(c, "const e=document.querySelector(%s); if(!e) return false; e.click(); return true" % json.dumps(sel)); time.sleep(wait)
        if not r: print("  missing:", sel)
        return r
    def state(c): return js(c, "return document.querySelector('.ru').dataset.state")
    def lived(c, extra=None, first_time=False):
        x = dict(LIVED); x.update(extra or {})
        if first_time: x = {"cookies": False, "installNudge": "done", "pics": True, "coach:demo:fastest": False, "coach:demo:survival": False, "coach:demo:groups": False}  # a first-timer sees the demos
        F.fresh(c, extra=x); js(c, PATCH)
        if not first_time:
            js(c, "const k='rankup:rankup:history', h=JSON.parse(localStorage.getItem(k)||'[]'); localStorage.setItem(k, JSON.stringify(%s.concat(h))); return 1" % json.dumps(EXTRA_HISTORY))
            js(c, "localStorage.setItem('rankup:rankup:rooms', %s); return 1" % json.dumps(json.dumps(ROOMS)))
        time.sleep(0.4)
    def away(c):
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"):
            js(c, "document.querySelector('[data-act=moment-continue]').click(); return 1"); time.sleep(0.8)
    def home(c):
        away(c)
        for _ in range(4):
            if state(c) == "home": break
            js(c, "const t=document.querySelector('.ru-tab[data-tab=play]'), b=document.querySelector('[data-act=back], .ru-back, [data-act=close], [data-act=exit]');"
                  "if(t && t.offsetParent) t.click(); else if(b) b.click(); else history.back(); return 1"); time.sleep(0.5)
        if state(c) != "home": print("  could not get home from", state(c))
        js(c, "window.scrollTo(0,0); return 1")
    def sheet(c, deck):
        home(c); click(c, "[data-act=topics]", 0.4); click(c, ".ru-regions .ru-cat[data-deck=%s]" % deck, 0.5)
    def go(c, deck, way, level="normal"):
        away(c); sheet(c, deck); click(c, ".ru-psway[data-way=%s]" % way, 0.15); click(c, ".ru-pslvl[data-level=%s]" % level, 0.15); click(c, ".ru-psplay", 0.9)
    def value(cid): return F.CARD[cid][1]["value"]

    with chrome(size) as c:
        # ---- a returning player's game: plays a few real games first so History is real ----
        lived(c)
        for deck, way in (("height", "rush"), ("boxoffice", "classic"), ("speed", "survival")):
            go(c, deck, way)
            for _ in range(6):
                st = state(c)
                if st == "tot":
                    a, b = F.tot_cards(c); hi = a if value(a) > value(b) else b
                    js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); time.sleep(1.0)
                elif st == "ready": F.place(c, True, 1.1)
            js(c, "const x=document.querySelector('[data-act=exit]'); if(x) x.click(); return 1"); time.sleep(0.6)
        home(c); js(c, "window.scrollTo(0,0); return 1"); shot(c, "home", 1.0)
        js(c, "window.scrollTo(0, 800); return 1"); shot(c, "home-lower")
        js(c, "window.scrollTo(0, 99999); return 1"); shot(c, "home-bottom")
        js(c, "window.scrollTo(0, 0); return 1")
        click(c, ".ru-streakpill, [data-act=streak], [data-act=streak-panel]", 1.5); shot(c, "streak-page"); home(c)
        click(c, "[data-act=language]", 0.4); shot(c, "language-sheet"); click(c, "[data-act=close]")
        click(c, "[data-act=topics]", 0.5); shot(c, "all-topics")
        js(c, "window.scrollTo(0, 99999); return 1"); shot(c, "all-topics-bottom"); js(c, "window.scrollTo(0,0); return 1")
        topics = js(c, "return [...document.querySelectorAll('.ru-posters.all .ru-poster')].map(p => p.dataset.topic)") or []
        for t in topics:
            click(c, ".ru-posters.all .ru-poster[data-topic=%s]" % json.dumps(t), 0.6); shot(c, "topic-" + t.lower().replace(" ", "-").replace(":", ""))
            js(c, "history.back(); return 1"); time.sleep(0.5)
            if not js(c, "return !!document.querySelector('.ru-posters.all')"): home(c); click(c, "[data-act=topics]", 0.4)
        sheet(c, "height"); shot(c, "sheet-category")
        click(c, ".ru-pslvl[data-level=hard]", 0.4); shot(c, "sheet-hard"); click(c, ".ru-psheet [data-act=close]")
        home(c); click(c, "[data-play=daily]", 0.6); shot(c, "sheet-today"); click(c, ".ru-psheet [data-act=close]")
        # ---- every way to play, returning player ----
        go(c, "height", "rush"); shot(c, "rush-start", 0.3)
        a, b = F.tot_cards(c); hi = a if value(a) > value(b) else b; lo = b if hi == a else a
        js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi); shot(c, "rush-right", 0.25)
        time.sleep(1.0); a, b = F.tot_cards(c); lo = a if value(a) < value(b) else b
        js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); shot(c, "rush-wrong", 0.25)
        t0 = time.time()
        while state(c) == "tot" and time.time() - t0 < 75:
            ab = F.tot_cards(c)
            if ab: js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % ab[0])
            time.sleep(0.9)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "rush-moment", 0.1); away(c)
        shot(c, "rush-end", 0.4)
        click(c, ".ru-panel [data-act=review]", 0.8); shot(c, "rush-review")
        go(c, "height", "classic"); shot(c, "rank-start", 0.4)
        F.place(c, True, 1.2); shot(c, "rank-after-right", 0.1)
        F.place(c, False, 1.4); shot(c, "rank-after-wrong", 0.1)
        for _ in range(12):
            if state(c) != "ready": break
            F.place(c, True, 1.0)
        for _ in range(6):
            if state(c) != "ready": break
            F.place(c, False, 1.0)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "rank-moment", 0.1); away(c)
        shot(c, "rank-end", 0.4)
        go(c, "speed", "survival"); shot(c, "survival-start", 0.4)
        a, b = F.tot_cards(c); lo = a if value(a) < value(b) else b
        js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo); shot(c, "survival-miss", 0.4)
        for _ in range(4):
            if state(c) != "tot": break
            time.sleep(0.8); ab = F.tot_cards(c)
            if ab: lo = ab[0] if value(ab[0]) < value(ab[1]) else ab[1]; js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % lo)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "survival-moment", 0.1); away(c)
        shot(c, "survival-end", 0.4)
        # Fastest Finger, frame by frame from the moment it opens (his note: the clock starts before you can read)
        sheet(c, "height"); click(c, ".ru-psway[data-way=fastest]", 0.15); click(c, ".ru-psplay", 0.0)
        for k, w in enumerate((0.15, 0.5, 1.0)): shot(c, "fastest-open-%.1fs" % (w), w if k == 0 else w - (0.15, 0.5, 1.0)[k - 1])
        ids = js(c, "return [...document.querySelectorAll('.ru-fftile')].map(b => b.dataset.card)") or []
        ids.sort(key=lambda i: -value(i))
        for i in ids[:2]: js(c, "document.querySelector(\".ru-fftile[data-card='%s']\").click(); return 1" % i); time.sleep(0.15)
        shot(c, "fastest-two-picked", 0.1)
        for i in ids[2:]: js(c, "document.querySelector(\".ru-fftile[data-card='%s']\").click(); return 1" % i); time.sleep(0.15)
        shot(c, "fastest-locked", 0.25); shot(c, "fastest-revealed", 0.9)
        for _ in range(12):
            if state(c) != "ff": break
            js(c, "const n=document.querySelector('[data-act=next]'); if(n) n.click(); return 1"); time.sleep(0.9)
            ids = js(c, "return [...document.querySelectorAll('.ru-fftile')].map(b => b.dataset.card)") or []
            ids.sort(key=lambda i: -value(i))
            for i in ids: js(c, "const e=document.querySelector(\".ru-fftile[data-card='%s']\"); if(e) e.click(); return 1" % i); time.sleep(0.05)
            time.sleep(2.2)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "fastest-moment", 0.1); away(c)
        shot(c, "fastest-end", 0.4)
        # Spot (Groups' key): nine photos, tap all that fit, Check
        go(c, "height", "groups"); shot(c, "spot-start", 0.6)
        def spot_fit():
            return js(c, "const q=document.querySelector('.ru-spq h1').textContent; return q") or ""
        ids = js(c, "return [...document.querySelectorAll('.ru-sptile')].map(b => b.dataset.card)") or []
        if ids:
            js(c, "document.querySelector(\".ru-sptile[data-card='%s']\").click(); return 1" % ids[0]); shot(c, "spot-one-selected", 0.2)
            for i in ids[1:3]: js(c, "document.querySelector(\".ru-sptile[data-card='%s']\").click(); return 1" % i); time.sleep(0.1)
            shot(c, "spot-three-selected", 0.2)
            click(c, "[data-act=check]", 0.2); shot(c, "spot-checking", 0.3); shot(c, "spot-revealed", 1.0)
        for _ in range(6):
            if state(c) != "groups": break
            js(c, "const n=document.querySelector('[data-act=next]'); if(n) n.click(); return 1"); time.sleep(1.6)
            if state(c) != "groups": break
            ids = js(c, "return [...document.querySelectorAll('.ru-sptile')].map(b => b.dataset.card)") or []
            for i in ids[:3]: js(c, "const e=document.querySelector(\".ru-sptile[data-card='%s']\"); if(e) e.click(); return 1" % i); time.sleep(0.05)
            click(c, "[data-act=check]", 1.2)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "spot-moment", 0.1); away(c)
        shot(c, "spot-end", 0.4)
        # Quiz (Real or fake's key): a read beat, four answers, the lock, the answer sheet
        go(c, "height", "real"); shot(c, "quiz-read", 0.2); shot(c, "quiz-start", 1.0)
        click(c, ".ru-qzopt[data-right]", 0.2); shot(c, "quiz-lock", 0.05); shot(c, "quiz-right", 0.7)
        click(c, ".ru-qzsheet [data-act=next]", 1.2)
        click(c, ".ru-qzopt:not([data-right])", 0.2); shot(c, "quiz-wrong", 0.8)
        for _ in range(12):
            if state(c) != "real": break
            click(c, ".ru-qzsheet [data-act=next]", 1.1); click(c, ".ru-qzopt[data-right]", 0.8)
        time.sleep(1.5)
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): shot(c, "quiz-moment", 0.1); away(c)
        shot(c, "quiz-end", 0.4)
        # ---- History, Friends, You (the same player: History holds the games just played) ----
        away(c); home(c)
        click(c, ".ru-tab[data-tab=learned]", 0.8); shot(c, "history")
        js(c, "window.scrollTo(0, 800); return 1"); shot(c, "history-lower"); js(c, "window.scrollTo(0,0); return 1")
        click(c, "[data-ntab=practise]", 0.6); shot(c, "history-practise")
        click(c, ".ru-tab[data-tab=friends]", 1.2); shot(c, "friends")
        js(c, "window.scrollTo(0, 800); return 1"); shot(c, "friends-lower"); js(c, "window.scrollTo(0,0); return 1")
        click(c, ".ru-ftable [data-act=together]", 0.6); shot(c, "friends-together-sheet"); click(c, "[data-act=close]", 0.3)
        click(c, ".ru-tab[data-tab=you]", 0.8); shot(c, "you")
        js(c, "window.scrollTo(0, 800); return 1"); shot(c, "you-lower")
        js(c, "window.scrollTo(0, 99999); return 1"); shot(c, "you-bottom"); js(c, "window.scrollTo(0,0); return 1")
        click(c, "[data-act=settings]", 0.6); shot(c, "settings")
        js(c, "window.scrollTo(0, 99999); return 1"); shot(c, "settings-bottom")
        # ---- a first-timer: the first game in each new way ----
        for way in ("survival", "fastest", "groups", "real", "rush", "classic"):
            lived(c, first_time=True); time.sleep(0.6)
            if way == "rush": shot(c, "first-home", 0.3)
            go(c, "height", way); shot(c, "first-" + way, 0.4)
    # contact sheets of six, for a quick look
    try:
        from PIL import Image
        files = sorted(f for f in os.listdir(out) if f.endswith(".png"))
        for k in range(0, len(files), 6):
            ims = [Image.open(out + f) for f in files[k:k + 6]]
            w = 360 if size == "phone" else 720
            hs = [int(im.height * w / im.width) for im in ims]
            sheet_ = Image.new("RGB", ((w + 10) * len(ims), max(hs)), "white")
            for i, im in enumerate(ims): sheet_.paste(im.convert("RGB").resize((w, hs[i])), (i * (w + 10), 0))
            sheet_.save(out + "sheet-%02d.jpg" % (k // 6 + 1), quality=80)
    except Exception as e: print("sheets:", e)
    print(size, n[0], "screens in", out)

def run_more(size):
    """Tile details, album, medals, past puzzles, Call it, Know me, the friend room, a friend's challenge link, dark mode,
    German, and Europe's first-visit cookie question."""
    out = os.path.join(REPO, "test", "out", "audit", size + "-more") + "/"; os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(out + f)
    n = [0]
    def js(c, code):
        try: return c.eval(code)
        except Exception as e: print("  js:", code[:50], repr(e)[:100]); return None
    def shot(c, name, wait=0.5): time.sleep(wait); n[0] += 1; c.shot(out + "%02d-%s.png" % (n[0], name))
    def click(c, sel, wait=0.4):
        r = js(c, "const e=document.querySelector(%s); if(!e) return false; e.click(); return true" % json.dumps(sel)); time.sleep(wait)
        if not r: print("  missing:", sel)
        return r
    def state(c): return js(c, "return document.querySelector('.ru').dataset.state")
    def away(c):
        if js(c, "return !!document.querySelector('[data-act=moment-continue]')"): js(c, "document.querySelector('[data-act=moment-continue]').click(); return 1"); time.sleep(0.8)
    def tab(c, t):
        away(c)
        for _ in range(4):  # pages without the tab bar (album, medals, a game): step back first
            if js(c, "const e=document.querySelector('.ru-tab[data-tab=%s]'); return !!e && !!e.offsetParent" % t): break
            js(c, "const b=document.querySelector('.ru-sheet [data-act=close], [data-act=back], [data-act=exit], [data-act=close]'); if(b) b.click(); else history.back(); return 1"); time.sleep(0.5)
        js(c, "const e=document.querySelector('.ru-tab[data-tab=%s]'); if(e) e.click(); return 1" % t); time.sleep(0.7)
    def lived(c, **extra):
        x = dict(LIVED); x.update(extra); F.fresh(c, extra=x); js(c, PATCH)
        js(c, "const k='rankup:rankup:history', h=JSON.parse(localStorage.getItem(k)||'[]'); localStorage.setItem(k, JSON.stringify(%s.concat(h))); return 1" % json.dumps(EXTRA_HISTORY))
        js(c, "localStorage.setItem('rankup:rankup:rooms', %s); return 1" % json.dumps(json.dumps(ROOMS))); time.sleep(0.3)
    def play_rush(c, deck="height", picks=5):
        tab(c, "play"); click(c, "[data-act=topics]"); click(c, ".ru-regions .ru-cat[data-deck=%s]" % deck, 0.5)
        click(c, ".ru-psway[data-way=rush]", 0.15); click(c, ".ru-psplay", 0.9)
        for _ in range(picks):
            ab = F.tot_cards(c)
            if ab: js(c, "document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % ab[0])
            time.sleep(0.9)
    with chrome(size) as c:
        lived(c); play_rush(c)
        js(c, "const x=document.querySelector('[data-act=exit]'); if(x) x.click(); return 1"); time.sleep(0.6); away(c)
        tab(c, "learned"); click(c, ".ru-hgame", 0.8); shot(c, "history-game-review")
        click(c, ".ru-rvrow", 0.5); shot(c, "review-row-open")
        tab(c, "play"); click(c, "[data-act=topics]"); click(c, ".ru-regions .ru-cat[data-deck=height]", 0.5)
        click(c, "[data-act=album]", 0.8); shot(c, "album")
        js(c, "window.scrollTo(0, 900); return 1"); shot(c, "album-lower")
        tab(c, "you"); click(c, "[data-act=medals]", 0.8); shot(c, "medals")
        tab(c, "you"); click(c, "[data-act=bests]", 0.8); shot(c, "bests")
        tab(c, "you"); click(c, "[data-act=archive]", 0.8); shot(c, "past-puzzles")
        tab(c, "you"); click(c, "[data-act=medal-rules]", 0.6); shot(c, "medal-rules"); click(c, "[data-act=close]")
        tab(c, "friends"); click(c, ".ru-ftable [data-act=call]", 1.0); shot(c, "callit-home")
        click(c, "[data-act=call-make], [data-act=call-new], [data-act=call-own]", 0.8); shot(c, "callit-make")
        tab(c, "friends"); click(c, ".ru-ftable [data-act=quiz]", 0.8); shot(c, "knowme-make")
        tab(c, "friends"); click(c, ".ru-ftable [data-act=together]", 0.6); click(c, "[data-act=send-invite]", 1.5); shot(c, "room-waiting")
        js(c, "history.back(); return 1"); time.sleep(0.6)
        F.fresh(c, url=F.BASE + "?rush=123456&s=14&cat=height&lvl=normal&rg=w", extra={"cookies": False, "installNudge": "done", "pics": True}); time.sleep(1.0); shot(c, "challenge-link-rush")
        F.fresh(c, url=F.BASE + "?ff=123456&s=7&cat=height&lvl=normal&rg=w", extra={"cookies": False, "installNudge": "done", "pics": True}); time.sleep(1.0); shot(c, "challenge-link-fastest")
        F.fresh(c, url=F.BASE + "?p=today", extra={"cookies": False, "installNudge": "done", "pics": True}); time.sleep(1.0); shot(c, "today-link")
        lived(c, theme="dark"); shot(c, "dark-home", 0.8); play_rush(c, picks=1); shot(c, "dark-rush")
        js(c, "const x=document.querySelector('[data-act=exit]'); if(x) x.click(); return 1"); time.sleep(0.5); tab(c, "friends"); shot(c, "dark-friends")
        lived(c, lang="de"); shot(c, "de-home", 0.8)
        click(c, "[data-act=topics]"); click(c, ".ru-regions .ru-cat[data-deck=height]", 0.5); shot(c, "de-sheet")
        click(c, ".ru-psway[data-way=groups]", 0.15); click(c, ".ru-psplay", 0.9); shot(c, "de-groups")
        tab(c, "you"); shot(c, "de-you")
        c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
        F.fresh(c, extra={"installNudge": "done", "pics": True}); time.sleep(1.2); shot(c, "europe-first-visit")
        c.send("Emulation.setTimezoneOverride", timezoneId="Asia/Kolkata")
        lived(c); play_rush(c, picks=1); click(c, "[data-act=gear]", 0.5); shot(c, "game-settings-sheet")
    print(size, "more:", n[0], "screens in", out)

F.start_server()
try:
    for s in ONLY: (run_more if MORE else run)(s)
finally:
    F.stop_server()
