import sys, time, json, subprocess, os
sys.path.insert(0, "/Users/agosh/Game/Climate Change/tools")
from cdp import Chrome
P = os.path.dirname(os.path.abspath(__file__)); OUT = P + "/shots"; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen([sys.executable, P + "/serve.py", "4431", P])
time.sleep(0.6)
def touch(c, kind, x, y):
    pts = [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1, "radiusX": 6, "radiusY": 6, "force": 1}]
    c.send("Input.dispatchTouchEvent", type=kind, touchPoints=pts)
def st(c): return c.eval("return JSON.stringify(window.__rank())")
def rect(c, sel): return json.loads(c.eval(f"return JSON.stringify(document.querySelector('{sel}').getBoundingClientRect())"))
try:
    with Chrome(390, 844, mobile=True) as c:
        c.resize(390, 844, mobile=True, dpr=2); c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        c.goto("http://127.0.0.1:4431/test.html", settle=1.5)
        errs = c.eval("return String(window.__rank ? 'ok' : 'nohook') + ' cards:' + document.querySelectorAll('.card').length")
        print("hook:", errs); print("state:", st(c))
        c.sleep(1.1); c.shot(OUT + "/01-demo.png")
        c.sleep(3.0); c.shot(OUT + "/02-rest.png")
        s = json.loads(st(c)); print("start", s)
        h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
        # drag to the right gap
        def drag_to(want_gap, shot=None, release=True):
            touch(c, "touchStart", hx, hy); c.sleep(0.05)
            y = hy; reached = False
            for i in range(80):
                y -= 9; touch(c, "touchMove", hx, y); c.sleep(0.016)
                g = json.loads(st(c))["gap"]
                if g == want_gap and json.loads(st(c))["mode"] == "drag":
                    reached = True; break
            if shot: c.sleep(0.3); c.shot(shot)
            if release: touch(c, "touchEnd", hx, y)
            return reached, y
        def right_gap(s):
            v = s["hand"][1]; vals = [x[1] for x in s["line"]]
            g = 0
            while g < len(vals) and vals[g] > v: g += 1
            return g
        s = json.loads(st(c)); g = right_gap(s); print("hand", s["hand"], "right gap", g)
        ok, y = drag_to(g, OUT + "/03-drag.png"); print("reached", ok)
        c.sleep(0.75); c.shot(OUT + "/04-reveal.png"); c.sleep(1.2)
        print("after 1:", st(c))
        for k in range(6):
            s = json.loads(st(c)); g = right_gap(s); drag_to(g); c.sleep(2.0)
        print("after 7:", st(c))
        s = json.loads(st(c)); g = right_gap(s); drag_to(g); c.sleep(0.9); c.shot(OUT + "/05-zone-stamp.png"); c.sleep(1.5)
        print("after 8:", st(c))
        # a wrong drop
        s = json.loads(st(c)); g = right_gap(s); wrong = 0 if g != 0 else len(s["line"])
        drag_to(wrong); c.sleep(0.9); c.shot(OUT + "/06-wrong.png"); c.sleep(0.6); c.shot(OUT + "/07-wrong-moved.png"); c.sleep(1.2)
        print("after wrong:", st(c))
        # tap mode
        touch(c, "touchStart", hx, hy); c.sleep(0.06); touch(c, "touchEnd", hx, hy); c.sleep(0.5); c.shot(OUT + "/08-tap-mode.png")
        print("tap mode:", json.loads(st(c))["mode"])
        s = json.loads(st(c)); g = right_gap(s)
        c.eval(f"document.querySelector('.ins[data-gap=\"{g}\"]').click(); return 1"); c.sleep(2.0)
        print("after tap place:", st(c))
        # more rights to grow the line, then a fisheye drag
        for k in range(4):
            s = json.loads(st(c)); g = right_gap(s); drag_to(g); c.sleep(2.0)
        s = json.loads(st(c)); g = right_gap(s); drag_to(g, OUT + "/09-fisheye.png", release=False)
        touch(c, "touchMove", hx, hy + 10); c.sleep(0.1); touch(c, "touchEnd", hx, hy + 10); c.sleep(0.6)
        print("cancel back to hand:", json.loads(st(c))["mode"], json.loads(st(c))["busy"])
        c.shot(OUT + "/10-rest-long.png")
        # three wrongs to end
        for k in range(3):
            s = json.loads(st(c))
            if s["over"]: break
            g = right_gap(s); wrong = 0 if g != 0 else len(s["line"]); drag_to(wrong); c.sleep(2.6)
        c.sleep(0.8); c.shot(OUT + "/11-end.png"); print("end:", st(c))
finally:
    srv.terminate()
