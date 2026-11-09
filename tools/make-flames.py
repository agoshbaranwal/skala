#!/usr/bin/env python3
"""Pictures of the fire, for small places (the streak pill), phones without the graphics chip's
drawing, and the "less motion" setting. Taken from the real flame, so they always match it.
Run after changing the fire:  python3 tools/make-flames.py   (writes fire/*.webp)"""
import base64, io, os, sys, threading, http.server, socketserver
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
from cdp import Chrome
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLAME = open(os.path.join(ROOT, "src/flame.js")).read()
PAGE = """<!doctype html><meta charset=utf8><div id=h style="position:absolute;left:300px;top:300px"></div>
<script>window.Triviw={};</script><script src=/flame.js></script>"""
class Q(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        body = (FLAME if s.path == "/flame.js" else PAGE).encode()
        s.send_response(200); s.send_header("Content-Length", str(len(body))); s.end_headers(); s.wfile.write(body)
    def log_message(s, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Q); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
# name, state, tier, how long it runs first (a good-looking moment), seed
SHOTS = [("lit", "lit", 1, 2.2), ("gold", "lit", 3, 2.6), ("dozing", "dozing", 0, 1.5), ("risk", "risk", 0, 1.8), ("frozen", "frozen", 1, 1.0), ("broken", "broken", 0, 1.0)]
out = os.path.join(ROOT, "fire"); os.makedirs(out, exist_ok=True)
SIZE = 640  # px tall while drawing; the saved pictures are trimmed to the flame and 300 px tall
try:
    with Chrome(1500, 1500, gpu=True) as c:
        c.resize(1500, 1500, dpr=1)
        c.goto(f"http://127.0.0.1:{port}/", settle=1.0)
        for name, state, tier, run in SHOTS:
            js = """document.getElementById('h').innerHTML='';
              const F=Triviw.Flame.create({size:%d,state:'%s',tier:%d,manual:true,dpr:1}); F.seed=5.3; F.t=7.1;
              document.getElementById('h').append(F.el);
              for(let i=0;i<%d;i++)F.step(1/30); F.parts.length=0; F.blobs.length=0; for(let i=0;i<24;i++)F.blobArr[i]=0; F.render();
              return F.cv.toDataURL('image/png')""" % (SIZE, state, tier, int(run * 30))
            data = c.eval(js)
            im = Image.open(io.BytesIO(base64.b64decode(data.split(",")[1]))).convert("RGBA")
            # Keep the body, lose the glow and the ground shadow: small places have their own background.
            r, g, b_, a_ = im.split()
            a_ = a_.point(lambda v: max(0, min(255, int((v - 96) * 255 / 159))))
            im = Image.merge("RGBA", (r, g, b_, a_))
            box = a_.point(lambda v: 255 if v > 40 else 0).getbbox()
            im = im.crop(box)
            h = 300; w = round(im.width * h / im.height)
            im = im.resize((w, h), Image.LANCZOS)
            path = os.path.join(out, name + ".webp")
            im.save(path, "WEBP", quality=90, alpha_quality=95, method=6)
            print(name, im.size, os.path.getsize(path) // 1024, "KB")
finally:
    srv.shutdown()
