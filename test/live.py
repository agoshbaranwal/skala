# The live site, after a release (Round 26 on): each place gets its own categories and nobody else's; units and money the
# local way; Rush in dark mode rings the card green or red at once; pictures (on for everyone since Round 27) load from the site
# with their credits; the console stays clean. Headless, no tab.      python3 test/live.py
# (Kept in the repo, not a scratch folder: Round 24's live checks were wiped with /private/tmp.)
import sys, time, json, urllib.request
import os
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools"))
from cdp import Chrome
URL = "https://playskala.vercel.app/"
OUT = os.path.join(REPO, "test", "out", "live") + "/"; os.makedirs(OUT, exist_ok=True)
ok = True
def check(c_, what):
    global ok; ok &= bool(c_); print(("  ok   " if c_ else "  FAIL ") + what)
SEED = "if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); for (const [k, v] of Object.entries({hintsSeen: true, dlAsked: 'later', cookies: false, installNudge: 'done', dev: 'live25r1'})) localStorage.setItem('rankup:rankup:' + k, JSON.stringify(v)); } window.__e = []; addEventListener('error', e => window.__e.push(e.message));"
built = json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"]
def topics(c):
    c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.8)
    ids = set()
    for t in c.eval("return [...document.querySelectorAll('.ru-posters.all .ru-poster')].map(p => p.dataset.topic)"):
        if not c.eval("return !!document.querySelector('.ru-posters.all')"): c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
        c.eval("document.querySelector('.ru-posters.all .ru-poster[data-topic=\"%s\"]').click(); return 1" % t); time.sleep(0.5)
        ids.update(c.eval("return [...document.querySelectorAll('.ru-tgrid .ru-cat[data-deck]')].map(b => b.dataset.deck)") or [])
        c.eval("history.back(); return 1"); time.sleep(0.4)
    return ids
for tz, places, unit in (("Europe/Berlin", {"eu", "de"}, "8,849 m"), ("Asia/Kolkata", {"in", "cricket"}, "8,849 m"), ("America/New_York", {"us"}, "29,032 ft")):
    with Chrome(390, 844, mobile=True) as c:
        c.send("Emulation.setTimezoneOverride", timezoneId=tz)
        c.send("Page.addScriptToEvaluateOnNewDocument", source=SEED)
        c.goto(URL, settle=3.0); time.sleep(1.5)
        ids = topics(c)
        mine = {d["id"] for d in built if d.get("only") and set(d["only"]) & places}
        other = {d["id"] for d in built if d.get("only") and not set(d["only"]) & places}
        check(mine <= ids and not ids & other, "%s: its own %d categories show, nobody else's %s" % (tz, len(mine), sorted(ids & other)[:4]))
        check(c.eval("return RankUpEngine.format(8849, {suffix: ' m', compactFrom: null})") == unit, "  heights in %s" % unit)
        if tz == "Asia/Kolkata": check(c.eval("return RankUpEngine.format(499000, {kind: 'inr'})") == "\u20b94.99 lakh", "  rupees in lakh")
        c.shot(OUT + "live26-topics-%s.png" % tz.split("/")[1])
        check(not c.eval("return window.__e"), "  console clean %s" % c.eval("return window.__e"))
# Settings, Region; Rush in dark mode; pictures on by hand, loaded from the site; Picture credits.
with Chrome(390, 844, mobile=True) as c:
    c.send("Emulation.setTimezoneOverride", timezoneId="Europe/Berlin")
    c.send("Page.addScriptToEvaluateOnNewDocument", source=SEED.replace("cookies: false", "cookies: false, theme: 'dark', pics: true"))
    c.goto(URL, settle=3.0); time.sleep(1.5)
    c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.6)
    c.eval("document.querySelector('.ru-posters.all .ru-poster[data-topic=\"World\"]').click(); return 1"); time.sleep(0.6)
    c.eval("document.querySelector('.ru-tgrid .ru-cat[data-deck=height]').click(); return 1"); time.sleep(0.8)
    c.eval("document.querySelector('.ru-psway[data-way=rush]').click(); document.querySelector('.ru-psplay').click(); return 1"); time.sleep(2.5)
    pics = c.eval("return [...document.querySelectorAll('.ru-x-pick .ru-pic')].map(i => [i.src, i.naturalWidth])")
    check(pics and all(w > 0 for _, w in pics), "pictures load from the site %s" % [p[0][-30:] for p in (pics or [])])
    # Round 27, Big Picture: the verdict is a ring round the photo card and a tick or cross on it (the card keeps its photo).
    r = c.eval("const el = document.querySelector('.ru-x-pick'); el.click(); const cs = getComputedStyle(el), m = getComputedStyle(el, '::after'); return [el.className, cs.outlineColor + ' ' + cs.outlineWidth, m.content, m.backgroundColor]")
    # Round 28's look: a 3 px ring (test/final.py round26 holds the same)
    check((("win" in r[0] and r[1] == "rgb(18, 183, 106) 3px" and r[3] == "rgb(18, 183, 106)") or ("lose" in r[0] and r[1] == "rgb(229, 72, 77) 3px" and r[3] == "rgb(229, 72, 77)")) and r[2] not in ("none", "normal"),
          "Rush in dark mode: a green or red ring at once, with its mark %s" % r)
    c.shot(OUT + "live26-rush-dark.png")
    check(not c.eval("return window.__e"), "  console clean %s" % c.eval("return window.__e"))
cr = json.loads(urllib.request.urlopen(urllib.request.Request(URL + "dist/pics-credits.json", headers={"User-Agent": "skala-check"})).read())
check(len(cr) > 1500, "Picture credits on the site: %d" % len(cr))
print("ALL GOOD" if ok else "SOMETHING FAILED"); sys.exit(0 if ok else 1)
