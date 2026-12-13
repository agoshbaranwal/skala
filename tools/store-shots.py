#!/usr/bin/env python3
"""The stores' pictures, made from the real game: five screens in a phone on the brand's violet with
one line each, at every size the stores ask for (store/screens/), the feature graphic for Google Play,
and the install-dialog screenshots for the web (shots/). Headless, no tab anywhere.
    python3 tools/store-shots.py            then: node scripts/build.mjs (copies shots/ into site/)
"""
import base64, datetime as dt, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "test")); sys.path.insert(0, HERE)
sys.argv = ["final.py"]
import final as F
from cdp import Chrome
OUT = os.path.join(ROOT, "store", "screens"); os.makedirs(OUT, exist_ok=True)
RAW = os.path.join(ROOT, ".cache", "raw"); os.makedirs(RAW, exist_ok=True)
SHOTS = os.path.join(ROOT, "shots"); os.makedirs(SHOTS, exist_ok=True)
# Round 27: a store picture never leads with a real person's face (a celebrity in an advert reads as an endorsement), so
# the page's clock moves to the first day from today whose puzzle isn't in Celebrities (the same for everyone: engine.js).
import json as _json, subprocess as _sp, cdp as _cdp
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT = (_cdp.INIT_SCRIPT or "") + TERMS_SEED
def _first_day():
    js = ("const E=require('./src/engine.js'),m=require('./dist/decks-meta.json'),D=m.decks||m;"
          "for(let i=0;i<60;i++){const t=new Date(Date.now()+i*864e5).toISOString().slice(0,10);const d=E.dailyDeck(D,t);"
          "if(d.group!=='Celebrities'){console.log(JSON.stringify([i,t,d.id]));break}}")
    return _json.loads(_sp.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
_shift, _day, _deck = _first_day()
if _shift:
    _cdp.INIT_SCRIPT = (_cdp.INIT_SCRIPT or "") + (";{const s=%d,D=Date;class F extends D{constructor(...a){a.length?super(...a):super(D.now()+s)}static now(){return D.now()+s}}"
        "F.UTC=D.UTC;F.parse=D.parse;window.Date=F;}" % (_shift * 86400000))
print("store pictures for", _day, "(today's puzzle:", _deck + ")")
today = dt.date.today() + dt.timedelta(days=_shift); d = lambda k: (today - dt.timedelta(days=k)).isoformat()
lived = {"streak": {"n": 34, "last": today.isoformat(), "best": 34, "freezes": 2, "played": [d(k) for k in range(0, 34)], "frozen": []},
         "recent": ["height", "price", "films"], "best:normal:height": 16, "best:normal:price": 11, "best:normal:speed": 15, "best:normal": 16,
         "best:normal:films": 7, "stats": {"games": 164, "tiles": 1812, "right": 1390, "since": d(40)}, "installNudge": "done",
         "pics": True}  # Round 26: pictures on cards (on for everyone since Round 27's release)
def raw(size, name): return os.path.join(RAW, size + "-" + name + ".png")
def phone():
    c = Chrome(390, 844, mobile=True, gpu=True); c.resize(390, 844, mobile=True, dpr=3)
    c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5); return c
def capture(c, size):
    F.fresh(c, extra={k: v for k, v in lived.items() if k != "streak"} | {"streak": dict(lived["streak"], last=d(1), played=[d(k) for k in range(1, 34)])}); time.sleep(1.6)
    c.shot(raw(size, "home"))
    F.play_way(c, "classic", "height"); F.wait_state(c, "ready")
    for _ in range(4): F.place(c, True, 1.15)
    time.sleep(1.2); c.shot(raw(size, "game"))
    # Round 23: Review, after the same game ends (two misses at the end, so it shows a tick, a cross and the real order).
    for _ in range(4):
        if F.ru_state(c) != "ready": break
        F.place(c, False, 1.0)
    F.wait_state(c, "over", 4); time.sleep(1.0); F.moment_away(c, 3); time.sleep(0.5)
    c.eval("document.querySelector('.ru-panel [data-act=review]').click(); return 1"); F.wait_state(c, "review"); time.sleep(0.8)
    c.shot(raw(size, "review"))
    F.fresh(c, extra=lived); time.sleep(0.6)
    c.eval("document.querySelector('[data-act=streak],[data-act=streak-panel]').click(); return 1"); time.sleep(3.2)
    c.shot(raw(size, "streak"))
    F.fresh(c, extra=lived); time.sleep(0.6)
    F.play_way(c, "rush", "landmarks"); F.wait_state(c, "tot"); time.sleep(1.2)
    # Round 26: right picks until both cards on screen carry a photo (at least two first, so the row of answers shows
    # under the clock), then the right pick turns green
    for k in range(12):
        a, b = F.tot_cards(c); hi = a if F.CARD[a][1]["value"] > F.CARD[b][1]["value"] else b
        both = c.eval("return [...document.querySelectorAll('.ru-x-pick .ru-pic')].filter(i => i.complete && i.naturalWidth).length") == 2
        # Round 30: the shot is the pair waiting for its tap (after a tap the pair is already on its way out, and a 3rd
        # in a row puts its stamp over the cards); three right first, so the row of answers shows under the clock.
        if k >= 3 and both: break
        c.eval("document.querySelector(\".ru-x-pick[data-card='%s']\").click(); return 1" % hi)
        time.sleep(1.3)
    c.shot(raw(size, "higher"))
    F.fresh(c, extra=lived); time.sleep(0.6)
    c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(0.5); c.shot(raw(size, "friends"))
# Round 22 (14 Nov 2026): Settle it is gone; the Friends page is the games table.
# Round 23: Rush is the main way to play, so it comes second; Review is new.
CARDS = [("home", "Put things in order"), ("higher", "Beat the clock in Rush"), ("game", "Tallest, oldest, priciest"), ("review", "See every answer"), ("streak", "A fire that grows every day"), ("friends", "Play with friends")]
PAGE = """<!doctype html><meta charset=utf8><style>
@font-face { font-family: Rubik; font-weight: 300 900; src: url("file://%s/fonts/rubik-latin-wght-normal.woff2"); }
html,body{margin:0} body{width:%dpx;height:%dpx;overflow:hidden;position:relative;font-family:Rubik;background:linear-gradient(170deg,#5B41E0 0%%,#4B2FD0 58%%,#3B22B0 100%%)}
h1{position:absolute;left:%dpx;right:%dpx;top:%dpx;margin:0;text-align:center;color:#fff;font-weight:800;font-size:%dpx;line-height:1.04;letter-spacing:-.025em;text-wrap:balance}
.d{position:absolute;left:50%%;top:%dpx;width:%dpx;transform:translateX(-50%%);background:#17122B;border-radius:%dpx;padding:%dpx;box-shadow:0 %dpx 0 #2A1788}
.d img{display:block;width:100%%;border-radius:%dpx}
</style><h1>%s</h1><div class=d><img src="file://%s"></div>"""
def compose(c, name, words, src, w, h, out, wide=False):
    u = w / 1320
    head = 134 * u * (1 if not wide else 0.8)
    html = PAGE % (ROOT, w, h, 70 * u, 70 * u, 130 * u, head, 420 * u if not wide else 300 * u, 1000 * u if not wide else 1160 * u, 96 * u, 24 * u, 26 * u, 74 * u, words, src)
    path = os.path.join(RAW, "_c.html"); open(path, "w").write(html)
    c.resize(w, h, dpr=1); c.goto("file://" + path, settle=0.5); c.eval("return document.fonts.ready.then(() => 1)"); time.sleep(0.2)
    data = c.send("Page.captureScreenshot", format="jpeg", quality=90)
    open(out, "wb").write(base64.b64decode(data["data"]))
F.start_server()
try:
    with phone() as c: capture(c, "phone")
    with Chrome(1032, 1376, gpu=True) as c:
        c.resize(1032, 1376, dpr=2); capture(c, "ipad")
    with Chrome(1920, 1080, gpu=True) as c:
        c.resize(1920, 1080, dpr=1)
        F.fresh(c, extra=dict(lived, streak=dict(lived["streak"], last=d(1), played=[d(k) for k in range(1, 34)]))); time.sleep(2.4)
        c.shot(os.path.join(SHOTS, "desktop-home.png"))
    with Chrome(1320, 2868) as c:
        for i, (name, words) in enumerate(CARDS, 1):
            compose(c, name, words, raw("phone", name), 1320, 2868, os.path.join(OUT, "iphone-6.9-%d-%s.jpg" % (i, name)))
            compose(c, name, words, raw("phone", name), 1206, 2622, os.path.join(OUT, "iphone-6.3-%d-%s.jpg" % (i, name)))
            compose(c, name, words, raw("phone", name), 1080, 1920, os.path.join(OUT, "android-phone-%d-%s.jpg" % (i, name)))
            compose(c, name, words, raw("ipad", name), 2064, 2752, os.path.join(OUT, "ipad-13-%d-%s.jpg" % (i, name)), wide=True)
        # Google Play's feature graphic
        path = os.path.join(RAW, "_f.html")
        open(path, "w").write("""<!doctype html><meta charset=utf8><style>@font-face{font-family:Rubik;font-weight:300 900;src:url("file://%s/fonts/rubik-latin-wght-normal.woff2")}
html,body{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;font-family:Rubik;color:#fff;background:linear-gradient(165deg,#5B41E0,#3B22B0)}
h1{position:absolute;left:56px;top:150px;margin:0;font-weight:800;font-size:92px;line-height:1;letter-spacing:-3px;width:480px}
.t{position:absolute;width:290px;height:106px;border-radius:26px;background:#fff;color:#17122B;box-shadow:0 10px 0 rgba(23,18,43,.22);padding:16px 24px;box-sizing:border-box;right:44px}
.t b{display:block;font-weight:800;font-size:40px;line-height:1.05;letter-spacing:-1px}.t span{font-weight:600;font-size:22px;opacity:.78}
.a{top:44px;background:#FFD23F;transform:rotate(3deg)}.b{top:192px;right:110px;transform:rotate(-3deg)}.c{top:340px;background:#E6E1FF;transform:rotate(2deg)}</style>
<h1>Put things in order</h1><div class="t a"><b>828 m</b><span>Burj Khalifa</span></div><div class="t b"><b>330 m</b><span>Eiffel Tower</span></div><div class="t c"><b>?</b><span>Big Ben</span></div>""" % ROOT)
        c.resize(1024, 500, dpr=1); c.goto("file://" + path, settle=0.5); time.sleep(0.2)
        data = c.send("Page.captureScreenshot", format="jpeg", quality=92)
        open(os.path.join(OUT, "google-play-feature-1024x500.jpg"), "wb").write(base64.b64decode(data["data"]))
finally:
    F.stop_server()
# The web's install dialog uses plain 1080x1920 versions.
from PIL import Image
for n, f in (("home", "phone-home"), ("game", "phone-game"), ("streak", "phone-streak")):
    im = Image.open(raw("phone", n)).convert("RGB"); w, h = im.size
    th = int(w * 16 / 9); im = im.crop((0, 0, w, min(h, th))).resize((1080, 1920)); im.save(os.path.join(SHOTS, f + ".png"), optimize=True)
print("store pictures written")
