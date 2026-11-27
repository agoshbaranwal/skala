import sys, time, json, subprocess, os
sys.path.insert(0, "/Users/agosh/Game/Climate Change/tools")
from cdp import Chrome
P = os.path.dirname(os.path.abspath(__file__)); OUT = P + "/shots2"; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen([sys.executable, P + "/serve.py", "4433", P]); time.sleep(0.6)
def touch(c, kind, x, y):
    c.send("Input.dispatchTouchEvent", type=kind, touchPoints=[] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}])
st = lambda c: json.loads(c.eval("return JSON.stringify(window.__rank())"))
rect = lambda c, sel: json.loads(c.eval(f"return JSON.stringify(document.querySelector('{sel}').getBoundingClientRect())"))
def right_gap(s):
    v = s["hand"][1]; vals = [x[1] for x in s["line"]]; g = 0
    while g < len(vals) and vals[g] > v: g += 1
    return g
try:
    with Chrome(390, 844, mobile=True) as c:
        c.resize(390, 844, mobile=True, dpr=2); c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        c.goto("http://127.0.0.1:4433/test.html", settle=1.2)
        c.eval("localStorage.setItem('skala-rank-demo','true');localStorage.setItem('skala-rank-best','16');return 1")
        c.goto("http://127.0.0.1:4433/test.html", settle=1.6)
        c.shot(OUT + "/01-rest.png")
        h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
        def drag_to(want, shot=None, release=True, hold=0.3):
            touch(c, "touchStart", hx, hy); time.sleep(0.05); y = hy
            for i in range(90):
                y -= 8; touch(c, "touchMove", hx, y); time.sleep(0.014)
                s = st(c)
                if s["mode"] == "drag" and s["gap"] == want: break
            if shot: time.sleep(hold); c.shot(shot)
            if release: touch(c, "touchEnd", hx, y)
        s = st(c); drag_to(right_gap(s), OUT + "/02-drag-2cards.png")
        time.sleep(0.62); c.shot(OUT + "/03-right.png"); time.sleep(1.4)
        for k in range(6):
            s = st(c); drag_to(right_gap(s)); time.sleep(2.0)
        s = st(c); drag_to(right_gap(s), OUT + "/04-drag-long.png")
        time.sleep(1.32); c.shot(OUT + "/05-stamp.png"); time.sleep(1.6)
        print("zone:", st(c)["zone"], "right:", st(c)["right"])
        s = st(c); g = right_gap(s); w = 0 if g else len(s["line"]); drag_to(w)
        time.sleep(0.75); c.shot(OUT + "/06-wrong.png"); time.sleep(2.2)
        # tap mode
        touch(c, "touchStart", hx, hy); time.sleep(0.05); touch(c, "touchEnd", hx, hy); time.sleep(0.45); c.shot(OUT + "/07-tap.png")
        c.eval("document.querySelector('.ins').click(); return 1"); time.sleep(2.6)
        for k in range(3):
            s = st(c)
            if s["over"]: break
            g = right_gap(s); w = 0 if g else len(s["line"]); drag_to(w); time.sleep(2.8)
        time.sleep(0.6); c.shot(OUT + "/08-end.png"); print("end:", st(c)["right"], st(c)["over"])
finally:
    srv.terminate()
