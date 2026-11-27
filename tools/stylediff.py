"""tools/stylediff.py <git-ref> [out.json]: did a CSS prune take live styles?

On each screen (phone and computer, light and dark), read every element's computed style with the built stylesheet,
then swap in <ref>'s src/rankup.css, more.css, flame.css and picture.css plus today's src/look.css, on the same DOM with
animations off, and list every difference. Run after any prune of "dead" rules (Round 28: the look round's prune took
Call it's photo size and row padding while every suite passed). Build first (node scripts/build.mjs).
"""
import sys, os, time, json, collections, subprocess
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "test"))
import final as F

REF = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
OUT_JSON = sys.argv[2] if len(sys.argv) > 2 else "/tmp/stylediff.json"
OLD = "\n".join(subprocess.run(["git", "show", "%s:src/%s.css" % (REF, f)], cwd=REPO, capture_output=True, text=True, check=True).stdout
                for f in ("rankup", "more", "flame", "picture")) + "\n" + open(os.path.join(REPO, "src", "look.css")).read()
PROPS = ["display", "position", "width", "height", "min-width", "min-height", "max-width", "max-height", "margin-top", "margin-right",
         "margin-bottom", "margin-left", "padding-top", "padding-right", "padding-bottom", "padding-left", "font-size", "font-weight",
         "font-family", "line-height", "letter-spacing", "text-transform", "text-align", "white-space", "color", "background-color",
         "border-top-width", "border-top-color", "border-radius", "box-shadow", "gap", "flex-grow", "flex-shrink", "flex-basis",
         "flex-direction", "align-items", "justify-content", "grid-template-columns", "opacity", "visibility", "overflow-x",
         "overflow-y", "object-fit", "aspect-ratio", "top", "left", "right", "bottom", "z-index", "outline-width", "text-overflow",
         "-webkit-line-clamp", "transform", "filter", "outline-color", "outline-style"]
SETUP = """
window.__OLD = %s; window.__PROPS = %s;
if (!document.getElementById('__still')) { const s = document.createElement('style'); s.id = '__still'; s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'; document.head.append(s); }
window.__swap = (old) => { const l = document.querySelector('link[href*="rankup.css"]'); let s = document.getElementById('__alt');
  if (old) { if (!s) { s = document.createElement('style'); s.id = '__alt'; document.head.append(s); } s.textContent = window.__OLD; l.disabled = true; }
  else { l.disabled = false; if (s) s.remove(); } document.body.offsetHeight; };
window.__sig = (e) => { let s = e.tagName.toLowerCase(); if (e.classList.length) s += '.' + [...e.classList].slice(0, 3).join('.'); const a = e.getAttribute('data-act') || e.getAttribute('data-way') || e.getAttribute('data-tab'); if (a) s += '[' + a + ']';
  const p = e.parentElement && e.parentElement.closest('[class]'); return (p && p !== e ? (p.className.baseVal === undefined ? String(p.className).split(' ')[0] : '') + ' > ' : '') + s; };
window.__snap = () => [...document.querySelectorAll('.ru, .ru *')].filter(e => !(e.closest('svg') && e.tagName.toLowerCase() !== 'svg')).map(e => {
  const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return window.__PROPS.map(p => cs.getPropertyValue(p).replace(/url\\([^)]*\\)/g, 'url()')).concat([String(Math.round(r.width)), String(Math.round(r.height))]); });
window.__diff = () => { window.__swap(false); const els = [...document.querySelectorAll('.ru, .ru *')].filter(e => !(e.closest('svg') && e.tagName.toLowerCase() !== 'svg'));
  const B = window.__snap(); window.__swap(true); const A = window.__snap(); window.__swap(false);
  const names = window.__PROPS.concat(['box-w', 'box-h']), out = [];
  els.forEach((e, i) => { if (!A[i] || !B[i]) return; names.forEach((n, j) => { if (A[i][j] !== B[i][j]) out.push([window.__sig(e), n, A[i][j].slice(0, 90), B[i][j].slice(0, 90), (e.textContent || '').trim().slice(0, 24)]); }); });
  return out; };
return 1
""" % (json.dumps(OLD), json.dumps(PROPS))

found = collections.OrderedDict()
def snap(c, screen):
    c.eval(SETUP)
    time.sleep(0.15)
    d = c.eval("return window.__diff()")
    for sig, prop, a, b, txt in d:
        k = (sig, prop)
        if k not in found: found[k] = {"old": a, "new": b, "screens": [], "n": 0, "txt": txt}
        found[k]["n"] += 1
        if screen not in found[k]["screens"]: found[k]["screens"].append(screen)
    print("%-28s %5d differences" % (screen, len(d)), flush=True)

def safe(c, screen, fn):
    try:
        fn(); time.sleep(0.6); snap(c, screen)
    except Exception as e:
        print("%-28s skipped: %s" % (screen, str(e)[:120]), flush=True)

def js(c, s): c.eval(s + "; return 1")

F.start_server()
STATE = {"installNudge": "done", "cookies": False, "stats": {"games": 30, "tiles": 300, "right": 200},
         "streak": {"n": 4, "last": None, "best": 9, "freezes": 1, "played": [], "frozen": []}}
def tabto(c, t): js(c, "document.querySelector('.ru-tab[data-tab=%s]').click()" % t); time.sleep(0.4)
SCREENS = [
    ("home", lambda c: None),
    ("topics", lambda c: js(c, "document.querySelector('[data-act=topics]').click()")),
    ("topic page", lambda c: (js(c, "document.querySelector('[data-act=topics]').click()"), time.sleep(0.3), js(c, "document.querySelector('.ru-posters.all .ru-poster[data-topic=\\'Food and drink\\']').click()"))),
    ("sheet", lambda c: (js(c, "document.querySelector('[data-act=topics]').click()"), time.sleep(0.3), js(c, "document.querySelector('.ru-regions .ru-cat[data-deck]').click()"))),
    ("daily sheet", lambda c: js(c, "document.querySelector('[data-play=daily]').click()")),
    ("classic", lambda c: c.eval(F.go_js("height", "classic", "normal"))),
    ("classic placed", lambda c: (c.eval(F.go_js("height", "classic", "normal")), F.wait_state(c, "ready"), time.sleep(0.8), F.place(c, True, 1.2))),
    ("rush", lambda c: c.eval(F.go_js("speed", "rush", "normal"))),
    ("rush end", lambda c: (c.eval(F.FREEZE), c.eval(F.go_js("speed", "rush", "normal")), time.sleep(1.0), js(c, "window.__t += 70000"), time.sleep(1.8))),
    ("survival", lambda c: c.eval(F.go_js("height", "survival", "normal"))),
    ("fastest", lambda c: c.eval(F.go_js("height", "fastest", "normal"))),
    ("groups", lambda c: c.eval(F.go_js("height", "groups", "normal"))),
    ("real", lambda c: c.eval(F.go_js("height", "real", "normal"))),
    ("friends", lambda c: tabto(c, "friends")),
    ("history", lambda c: tabto(c, "learned")),
    ("you", lambda c: tabto(c, "you")),
    ("medals", lambda c: (tabto(c, "you"), js(c, "document.querySelector('[data-act=medals]').click()"))),
    ("settings", lambda c: (tabto(c, "you"), js(c, "document.querySelector('[data-act=settings]').click()"))),
    ("streak", lambda c: js(c, "document.querySelector('.ru-streakpill').click()")),
    ("call it", lambda c: (F.arrive(c, F.BASE + "?call=films2026"), F.wait_state(c, "callit"))),
]
for (w, h, tag) in ((390, 844, "phone"), (1280, 900, "wide")):
    c = F.Chrome(w, h, mobile=(w < 500))
    try:
        c.resize(w, h, dpr=1)
        for theme in ("light", "dark"):
            for name, fn in SCREENS:
                if theme == "dark" and name not in ("home", "rush", "classic placed", "friends", "you", "call it", "real", "groups"): continue
                st = dict(STATE); st["theme"] = theme
                F.fresh(c, extra=st); F.wait_state(c, "home", 8)
                safe(c, "%s %s %s" % (tag, theme, name), lambda: fn(c))
    finally:
        c.close()

rows = sorted(found.items(), key=lambda kv: (kv[0][0], kv[0][1]))
with open(OUT_JSON, "w") as f:
    json.dump([{"sig": k[0], "prop": k[1], **v} for k, v in rows], f, indent=0)
print(len(rows), "distinct differences; written to", OUT_JSON)
for (sig, prop), v in rows:
    if prop not in ("box-w", "box-h"): print("%-55s %-16s %-24s -> %-24s %s" % (sig[:55], prop, v["old"][:24], v["new"][:24], ",".join(v["screens"])[:60]))
