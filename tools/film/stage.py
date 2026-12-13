"""tools/film/stage.py <stage dir> <out dir>: renders a stage page (window.render(t), window.TOTAL) frame by frame at
1080x1350, 30 fps, headless (no tab): the teaser in the app's own fonts."""
import sys, os, base64, threading, http.server, socketserver, functools
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from cdp import Chrome
ST, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ST)); threading.Thread(target=srv.serve_forever, daemon=True).start()
c = Chrome(1080, 1350)
try:
    c.resize(1080, 1350, dpr=1); c.goto("http://127.0.0.1:%d/index.html" % srv.server_address[1], settle=1.5)
    c.eval("return window.READY || 1", timeout=300)  # a stage that preloads its pictures says when it is ready
    total = c.eval("return window.TOTAL"); n = int(total * 30); paths = []
    for i in range(n):
        c.eval("return window.render(%f)" % (i / 30))
        r = c.send("Page.captureScreenshot", format="jpeg", quality=93)
        p = os.path.join(OUT, "%04d.jpg" % i); open(p, "wb").write(base64.b64decode(r["data"])); paths.append(p)
    open(os.path.join(OUT, "list.txt"), "w").write("\n".join(paths)); print("frames", n, "seconds", round(total, 2))
finally:
    c.close(); srv.shutdown()
