"""tools/film/rec.py <name> <deck> <wrong picks, e.g. 6,13,19>: a Rush run in Film mode, 360x640 at 3x = 1080x1920, for
launch clips (Round 30, 4 Dec 2026). Build first (node scripts/build.mjs); it serves site/ itself and opens no tab.
The page's clock (performance.now, Date, rAF, timers) and its CSS animations run at RATE, so every frame of game time
is caught; frames go to test/out/film/<name>/ with frames.json. Then: python3 tools/film/assemble.py <name> <out.mp4>.
The streak is seeded as played today (no streak page after the run), Film mode is set on the page, and the address
line shows playskala.vercel.app. The streak seed is dated today, India time."""
import sys, os, time, json, threading, http.server, socketserver, functools, random
REPO = "/Users/agosh/Game/rankup-viral"; sys.path.insert(0, REPO + "/tools")
import cdp; cdp.TIMEZONE = "Asia/Kolkata"
from cdp import Chrome
NAME, DECK = sys.argv[1], sys.argv[2]; WRONG = {int(x) for x in sys.argv[3].split(",") if x}
RATE = 0.25; OUT = os.path.join(REPO, "test", "out", "film", NAME); os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
CARD = {}
for d in json.load(open(REPO + "/decks/index.json"))["decks"]:
    dk = json.load(open(REPO + "/decks/" + d["file"])); CARD.update({c["id"]: c for c in dk["cards"]})
class Q(http.server.SimpleHTTPRequestHandler):
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(s, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=REPO + "/site")); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/" % port
CLOCK = r"""(()=>{const pn=performance.now.bind(performance),OD=Date,dn=OD.now.bind(OD);let r=1,rb=pn(),vb=rb;const d0=dn()-rb;
const v=()=>vb+(pn()-rb)*r;window.__setRate=(x)=>{vb=v();rb=pn();r=x;};window.__vt=v;performance.now=()=>v();
function ND(...a){if(!new.target)return OD();return a.length?new OD(...a):new OD(d0+v());}ND.prototype=OD.prototype;ND.now=()=>Math.round(d0+v());ND.parse=OD.parse;ND.UTC=OD.UTC;window.Date=ND;
const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(f)=>raf(()=>f(v()));
const st=window.setTimeout.bind(window),si=window.setInterval.bind(window);window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/r,...a);window.setInterval=(f,ms,...a)=>si(f,(ms||0)/r,...a);})();"""
import datetime
_today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date()  # the page runs on India time
STREAK = {"n": 12, "last": _today.isoformat(), "best": 20, "freezes": 2, "fz2": 1, "frozen": [],
          "played": [(_today - datetime.timedelta(days=k)).isoformat() for k in range(12)]}
c = Chrome(360, 640, mobile=True)
try:
    c.resize(360, 640, mobile=True, dpr=3)
    c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    c.send("Page.addScriptToEvaluateOnNewDocument", source=CLOCK)
    c.send("Animation.enable")
    c.goto(BASE + "config.js", settle=0.3)
    seed = {"streak": STREAK, "coach:rush": True, "hintsSeen": True, "dlAsked": "later", "favsAsked": True, "terms": "2026-12-04", "film": True, "cookies": False, "installNudge": "done", "rushClock": "60"}
    js = "localStorage.clear();" + "".join("localStorage.setItem(%s,%s);" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))) for k, v in seed.items())
    js += "['fastest','survival','groups','rush'].forEach((w)=>localStorage.setItem('rankup:rankup:coach:demo:'+w,'true')); return 1"
    c.eval(js); c.goto(BASE, settle=2.5)
    st = lambda: c.eval("const r=document.querySelector('.ru');return r?r.dataset.state:null")
    c.eval("const ch=document.querySelector('.ru-waychip[data-way=rush]'); if(ch&&ch.getAttribute('aria-checked')!=='true')(ch.querySelector('.main')||ch).click();"
           "const ck=document.querySelector('[data-act=clock]'); if(ck){ck.click(); const m=document.querySelector('[data-clock=\"60\"]'); if(m) m.click();} return 1"); time.sleep(0.4)
    c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.6)
    c.eval("document.querySelector('.ru-regions .ru-ccard[data-deck=%s] .go').click(); return 1" % DECK)
    t0 = time.time()
    while st() != "tot" and time.time() - t0 < 10: time.sleep(0.1)
    c.eval("document.querySelector('.ru').dataset.film='true'; return 1"); time.sleep(0.3)
    print("state", st(), "film", c.eval("return document.querySelector('.ru').dataset.film"), flush=True)
    time.sleep(1.0)
    c.eval("window.__setRate(%s); return 1" % RATE); c.send("Animation.setPlaybackRate", playbackRate=RATE)
    frames = []; vstart = c.eval("return window.__vt()"); last_pair = None; seen_at = None; n = 0; ended_at = None
    random.seed(NAME); think = lambda: random.uniform(1.6, 2.8)
    wait_for = 0.8
    while True:
        vt = (c.eval("return window.__vt()") - vstart) / 1000.0
        s = st()
        left = c.eval("const t=document.querySelector('.ru-rushbar .t');return t?parseFloat(t.textContent):99") if s == "tot" else 0
        if vt < 13 or left < 6.5 or s != "tot":
            c.eval("document.querySelectorAll('.ru-filmurl').forEach(u=>{if(u.textContent!=='playskala.vercel.app')u.textContent='playskala.vercel.app'});return 1")
            r = c.send("Page.captureScreenshot", format="jpeg", quality=90)
            p = os.path.join(OUT, "%05d.jpg" % len(frames)); open(p, "wb").write(__import__("base64").b64decode(r["data"])); frames.append((vt, p))
        else: time.sleep(0.05)
        if len(frames) == 40: print("address line", c.eval("const u=document.querySelector('.ru-filmurl');if(!u)return null;const r=u.getBoundingClientRect();return [r.top,r.bottom,u.textContent,getComputedStyle(u).display]"), flush=True)
        if s != "tot":
            if ended_at is None: ended_at = vt; print("ended at", round(vt, 1), "state", s, "picks", n, flush=True)
            if vt - ended_at > 5.0: break
            continue
        pair = c.eval("const b=[...document.querySelectorAll('.ru-x-pick')];return b.length===2&&!b[0].disabled?b.map(x=>x.dataset.card):null")
        if pair and pair != last_pair:
            if seen_at is None or pair != getattr(c, "_p", None): seen_at, c._p = vt, pair
            if vt - seen_at >= wait_for:
                a, b = pair; hi, lo = (a, b) if CARD[a]["value"] > CARD[b]["value"] else (b, a)
                n += 1; pick = lo if n in WRONG else hi
                c.eval("const e=document.querySelector(\".ru-x-pick[data-card='%s']\"); if(e) e.click(); return 1" % pick)
                last_pair = pair; seen_at = None; wait_for = think()
        if vt > 200: break
    json.dump(frames, open(os.path.join(OUT, "frames.json"), "w"))
    # the end card, drawn by the page itself in the game's own type
    c.eval("window.__setRate(1); return 1"); c.send("Animation.setPlaybackRate", playbackRate=1)
    c.eval("""const d=document.createElement('div'); d.id='endcard'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#FFFFFF;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#111114;font-family:Inter,system-ui,sans-serif';
      d.innerHTML='<img src="icons/icon-512.png" style="width:128px;height:128px;border-radius:30px"><div style="font-family:Anton,Impact,sans-serif;font-size:76px;letter-spacing:1px;line-height:1;margin-top:10px">SKALA</div><div style="font-size:20px;font-weight:600;color:#5B5670">Put things in order, every day</div><div style="margin-top:30px;padding:14px 26px;border-radius:999px;background:#111114;color:#fff;font-size:22px;font-weight:800">playskala.vercel.app</div>';
      document.querySelector('.ru').appendChild(d); return 1"""); time.sleep(1.2)
    c.shot(os.path.join(OUT, "endcard.png"))
    print("frames", len(frames), "game secs", round(frames[-1][0], 1), "picks", n, flush=True)
finally:
    c.close(); srv.shutdown()
