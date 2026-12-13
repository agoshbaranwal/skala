"""tools/film/rec_ways.py <scene> [deck]: the screens for the presentation video (13 Dec 2026, his brief: "a presentation of
what this game is. Screens. Simple, giving away really what it is"). A phone at 390x844, 2x, on the page's virtual clock
(as rec.py), so a turn plays out frame by frame; every tap leaves a soft ring where the finger landed.

  rush  [deck]   two correct picks in Rush (no clock)            -> test/out/film/pres-rush/
  quiz  [deck]   one Quiz question answered, the answer sheet    -> test/out/film/pres-quiz/
  rank  [deck]   two cards placed in Rank                        -> test/out/film/pres-rank/
  stills         Play, today's game, Friends (one frame each)    -> test/out/film/pres-stills/

Each scene folder has frames.json: [[seconds of game time, path], ...]. Build first (node scripts/build.mjs); it serves
site/ itself and opens no tab. Then tools/film/pres/ (the stage) and tools/film/stage.py render the video."""
import sys, os, time, json, threading, http.server, socketserver, functools, base64, datetime
REPO = "/Users/agosh/Game/rankup-viral"; sys.path.insert(0, REPO + "/tools")
import cdp; cdp.TIMEZONE = "Asia/Kolkata"
from cdp import Chrome
SCENE = sys.argv[1]
DECK = sys.argv[2] if len(sys.argv) > 2 else {"rush": "animalweight", "quiz": "protein", "rank": "whenhappened"}.get(SCENE)
RATE = 0.25
OUT = os.path.join(REPO, "test", "out", "film", "pres-" + SCENE); os.makedirs(OUT, exist_ok=True)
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
CLOCK = open(os.path.join(REPO, "tools", "film", "rec.py")).read().split('CLOCK = r"""')[1].split('"""')[0]
# Where a finger lands: a soft ring that grows and fades (drawn by the page, so it is in the frame).
TAP = r"""(()=>{const ring=(x,y)=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:'+(x-30)+'px;top:'+(y-30)+'px;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.5);border:3px solid rgba(17,17,20,.5);box-shadow:0 4px 14px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;animation:filmtap .7s ease-out forwards';document.body.appendChild(d);setTimeout(()=>d.remove(),800);};
const at=(e)=>{const t=e.target&&e.target.closest?e.target.closest('button,[data-act],.ru-x-pick,.ru-qzopt,.ru-ctbar,.ru-cthandcard,a')||e.target:null;if(!t||!t.getBoundingClientRect)return;const r=t.getBoundingClientRect();ring(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2);};
addEventListener('click',at,true);addEventListener('pointerdown',(e)=>{if(e.target&&e.target.closest&&e.target.closest('.ru-cthandcard'))at(e);},true);
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='@keyframes filmtap{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.35);opacity:0}}';document.head.appendChild(s);});})();"""
_today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date()
STREAK = {"n": 12, "last": _today.isoformat(), "best": 20, "freezes": 2, "fz2": 1, "frozen": [],
          "played": [(_today - datetime.timedelta(days=k)).isoformat() for k in range(12)]}
SEED = {"streak": STREAK, "hintsSeen": True, "dlAsked": "later", "favsAsked": True, "terms": "2026-12-04", "cookies": False,
        "installNudge": "done", "rushClock": "inf", "pics": True, "coach:modes": True, "stats": {"games": 5}}
HAND_TAP = """const h = document.querySelector('.ru-cthandcard'); if (!h) return false;
  const o = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 };
  h.dispatchEvent(new PointerEvent('pointerdown', o)); h.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, o, { buttons: 0 })));"""
BOARD = """const h = document.querySelector('.ru-cthandcard');
  const t = [...document.querySelectorAll('.ru-ctcol .ru-ctcard')].map(x => x.dataset.id);
  return { hand: h ? h.dataset.id : null, line: t, bars: document.querySelectorAll('.ru-ctbar').length };"""

c = Chrome(390, 844, mobile=True)
try:
    c.resize(390, 844, mobile=True, dpr=2)
    c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    c.send("Page.addScriptToEvaluateOnNewDocument", source=CLOCK)
    c.send("Page.addScriptToEvaluateOnNewDocument", source=TAP)
    c.send("Animation.enable")
    c.goto(BASE + "config.js", settle=0.3)
    js = "localStorage.clear();" + "".join("localStorage.setItem(%s,%s);" % (json.dumps("rankup:rankup:" + k), json.dumps(json.dumps(v))) for k, v in SEED.items())
    js += "['fastest','survival','groups','rush','real','classic','order'].forEach((w)=>localStorage.setItem('rankup:rankup:coach:demo:'+w,'true')); return 1"
    c.eval(js); c.goto(BASE, settle=2.5)
    st = lambda: c.eval("const r=document.querySelector('.ru');return r?r.dataset.state:null")
    shot = lambda name: c.shot(os.path.join(OUT, name))
    if SCENE == "stills":
        shot("home.png")
        c.eval("document.querySelector('[data-play=daily]').click(); return 1"); t0 = time.time()
        while st() != "ready" and time.time() - t0 < 8: time.sleep(0.1)
        time.sleep(1.5); shot("today.png")
        c.eval("const x=document.querySelector('[data-act=exit]'); if (x) x.click(); return 1"); time.sleep(1.0)
        c.eval("document.querySelector('.ru-tab[data-tab=friends]').click(); return 1"); time.sleep(1.5); shot("friends.png")
        print("stills", os.listdir(OUT)); sys.exit(0)
    way = {"rush": "rush", "quiz": "real", "rank": "classic"}[SCENE]
    c.eval("const ch=document.querySelector('.ru-waychip[data-way=%s]'); if(ch&&ch.getAttribute('aria-checked')!=='true')(ch.querySelector('.main')||ch).click(); return 1" % way); time.sleep(0.4)
    c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.6)
    c.eval("document.querySelector('.ru-regions .ru-ccard[data-deck=%s] .go').click(); return 1" % DECK)
    want = {"rush": "tot", "quiz": "real", "rank": "ready"}[SCENE]; t0 = time.time()
    while st() != want and time.time() - t0 < 10: time.sleep(0.1)
    print("state", st(), flush=True)
    c.eval("window.__setRate(%s); return 1" % RATE); c.send("Animation.setPlaybackRate", playbackRate=RATE)
    frames = []; v0 = c.eval("return window.__vt()")
    vt = lambda: (c.eval("return window.__vt()") - v0) / 1000.0
    def grab():
        r = c.send("Page.captureScreenshot", format="jpeg", quality=92)
        p = os.path.join(OUT, "%05d.jpg" % len(frames)); open(p, "wb").write(base64.b64decode(r["data"])); frames.append((vt(), p))
    plan = {"rush": [1.0, None], "quiz": [1.2], "rank": [1.0, None]}[SCENE]
    done_at = None; seen_at = None; last = None; acts = 0
    END = {"rush": 1.6, "quiz": 2.6, "rank": 1.8}[SCENE]  # game seconds kept after the last tap
    while True:
        grab(); t = frames[-1][0]
        if done_at is not None:
            if t - done_at > END: break
            continue
        if SCENE == "rush":
            pair = c.eval("const b=[...document.querySelectorAll('.ru-x-pick')];return b.length===2&&!b[0].disabled?b.map(x=>x.dataset.card):null")
            if pair and pair != last:
                if seen_at is None: seen_at = t
                if t - seen_at >= (plan[0] if acts == 0 else 1.0):
                    a, b = pair; hi = a if CARD[a]["value"] > CARD[b]["value"] else b
                    c.eval("const e=document.querySelector(\".ru-x-pick[data-card='%s']\"); if(e) e.click(); return 1" % hi)
                    last = pair; seen_at = None; acts += 1
                    if acts == 2: done_at = t
        elif SCENE == "quiz":
            ready = c.eval("const a=document.querySelector('.ru-qzarea');return !!a&&a.classList.contains('in')")
            if ready:
                if seen_at is None: seen_at = t; print("kind", c.eval("const b=document.querySelector('.ru-x-real');return b?b.dataset.kind:null"), flush=True)
                if t - seen_at >= plan[0]:
                    c.eval("const b=document.querySelector('.ru-qzopt[data-right]'); if (b) b.click(); return 1"); done_at = t
        elif SCENE == "rank":
            bd = c.eval(BOARD)
            if bd["hand"] and bd["hand"] != last and st() == "ready":
                if seen_at is None: seen_at = t
                if t - seen_at >= (plan[0] if acts == 0 else 0.9):
                    c.eval(HAND_TAP + " return 1")
                    grab(); grab()
                    v = CARD[bd["hand"]]["value"]; j = sum(1 for i in bd["line"] if CARD[i]["value"] < v)
                    c.eval("const b = document.querySelector('.ru-ctbar[data-space=\"%d\"]'); if (b) b.click(); return !!b" % j)
                    last = bd["hand"]; seen_at = None; acts += 1
                    if acts == 2: done_at = t
        if t > 30: break
    json.dump(frames, open(os.path.join(OUT, "frames.json"), "w"))
    print("frames", len(frames), "game secs", round(frames[-1][0], 2), "taps", acts if SCENE != "quiz" else 1, flush=True)
finally:
    c.close(); srv.shutdown()
