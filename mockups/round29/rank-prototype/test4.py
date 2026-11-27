import sys, time, json, subprocess, os
sys.path.insert(0, "/Users/agosh/Game/Climate Change/tools")
from cdp import Chrome
from PIL import Image
P = os.path.dirname(os.path.abspath(__file__)); OUT = P + "/shots4"; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen([sys.executable, P + "/serve.py", "4435", P]); time.sleep(0.6)
def touch(c, kind, x, y): c.send("Input.dispatchTouchEvent", type=kind, touchPoints=[] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}])
st = lambda c: json.loads(c.eval("return JSON.stringify(window.__rank())"))
rect = lambda c, sel: json.loads(c.eval(f"return JSON.stringify(document.querySelector('{sel}').getBoundingClientRect())"))
def right_gap(s):
    v = s["hand"][1]; vals = [x[1] for x in s["line"]]; g = 0
    while g < len(vals) and vals[g] > v: g += 1
    return g
def film(c, name, frames):
    ims = [Image.open(f).convert("RGB").resize((300, 650)) for f in frames]
    ims[0].save(OUT + "/" + name + ".gif", save_all=True, append_images=ims[1:], duration=70, loop=0, optimize=True)
try:
    with Chrome(390, 844, mobile=True) as c:
        c.resize(390, 844, mobile=True, dpr=1); c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        c.goto("http://127.0.0.1:4435/test.html", settle=1.0)
        c.eval("localStorage.setItem('skala-rank-demo','true');return 1")
        c.goto("http://127.0.0.1:4435/test.html", settle=1.6)
        for k in range(3):   # grow the line a little first
            s = st(c); h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
            touch(c, "touchStart", hx, hy); time.sleep(0.04); y = hy
            for i in range(90):
                y -= 8; touch(c, "touchMove", hx, y); time.sleep(0.012); s2 = st(c)
                if s2["mode"] == "drag" and s2["gap"] == right_gap(s): break
            touch(c, "touchEnd", hx, y); time.sleep(2.2)
        def filmed_drop(name, want_fn):
            s = st(c); want = want_fn(s); h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
            frames = []; n = 0
            def snap():
                nonlocal n; f = f"{OUT}/{name}-{n:03d}.png"; c.shot(f); frames.append(f); n += 1
            snap(); touch(c, "touchStart", hx, hy); snap(); y = hy
            for i in range(90):
                y -= 10; touch(c, "touchMove", hx, y); time.sleep(0.01)
                if i % 2 == 0: snap()
                s2 = st(c)
                if s2["mode"] == "drag" and s2["gap"] == want: break
            for i in range(4): snap(); time.sleep(0.03)
            touch(c, "touchEnd", hx, y)
            t0 = time.time()
            while time.time() - t0 < 2.6: snap(); time.sleep(0.03)
            film(c, name, frames); return st(c)
        print("right:", filmed_drop("film-right", right_gap)["run"])
        print("wrong:", filmed_drop("film-wrong", lambda s: 0 if right_gap(s) else len(s["line"]))["lives"])
    # computer, mouse
    with Chrome(1280, 820) as c:
        c.goto("http://127.0.0.1:4435/test.html", settle=1.6); c.shot(OUT + "/desktop.png")
        h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
        c.send("Input.dispatchMouseEvent", type="mouseMoved", x=hx, y=hy)
        c.send("Input.dispatchMouseEvent", type="mousePressed", x=hx, y=hy, button="left", clickCount=1)
        for i in range(30): c.send("Input.dispatchMouseEvent", type="mouseMoved", x=hx, y=hy - 12 * i, button="left", buttons=1); time.sleep(0.01)
        c.shot(OUT + "/desktop-drag.png")
        c.send("Input.dispatchMouseEvent", type="mouseReleased", x=hx, y=hy - 12 * 29, button="left", clickCount=1); time.sleep(2.2)
        print("mouse drop placed:", len(st(c)["line"]))
        # keyboard path
        c.eval("document.getElementById('hand').focus(); return 1")
        for key in ["Enter", "ArrowDown", "ArrowDown"]:
            c.send("Input.dispatchKeyEvent", type="keyDown", key=key, code=key, windowsVirtualKeyCode={"Enter": 13, "ArrowDown": 40}[key]); c.send("Input.dispatchKeyEvent", type="keyUp", key=key, code=key); time.sleep(0.15)
        c.shot(OUT + "/keyboard.png"); print("keyboard mode:", st(c)["mode"], st(c)["gap"])
        c.send("Input.dispatchKeyEvent", type="keyDown", key="Enter", code="Enter", windowsVirtualKeyCode=13); time.sleep(2.2)
        print("keyboard placed:", len(st(c)["line"]))
    # reduced motion
    with Chrome(390, 844, mobile=True, reduced_motion=True) as c:
        c.resize(390, 844, mobile=True, dpr=1); c.send("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        c.goto("http://127.0.0.1:4435/test.html", settle=1.4)
        s = st(c); h = rect(c, "#hand"); hx, hy = h["x"] + h["width"]/2, h["y"] + h["height"]/2
        touch(c, "touchStart", hx, hy); y = hy
        for i in range(60):
            y -= 10; touch(c, "touchMove", hx, y); time.sleep(0.01)
            if st(c)["mode"] == "drag": break
        touch(c, "touchEnd", hx, y); time.sleep(1.6); print("reduced motion:", st(c)["right"] + 3 - st(c)["lives"], "moves judged ok")
finally:
    srv.terminate()
