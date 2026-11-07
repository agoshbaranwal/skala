#!/usr/bin/env python3
"""The experiments' server: serves this folder to phones on the Wi-Fi, with no
caching, and keeps the lab's log. Every game sends small events (which version,
how long, the score, whether Share was pressed) to POST /log; they are written to
exp/log.jsonl, one per line. Nothing personal is kept: no addresses, no names;
a device is a random code made on that device.

    python3 tools/lab-server.py 5192          (then open http://<this Mac>:5192/exp/)
"""
import http.server, json, os, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG = os.path.join(ROOT, "exp", "log.jsonl")
KEYS = {"v", "t", "dev", "at", "ms", "ok", "score", "dur", "daily", "link", "made"}

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_POST(self):
        if self.path != "/log":
            self.send_error(404); return
        n = min(int(self.headers.get("Content-Length") or 0), 4000)
        try:
            ev = json.loads(self.rfile.read(n) or b"{}")
            ev = {k: v for k, v in ev.items() if k in KEYS and isinstance(v, (str, int, float, bool))}
            ev["got"] = int(time.time() * 1000)
            with open(LOG, "a") as f: f.write(json.dumps(ev) + "\n")
        except (ValueError, OSError):
            pass
        self.send_response(204); self.end_headers()

    def log_message(self, *args):  # no addresses in the Terminal either
        pass

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5192
    os.chdir(ROOT)
    print(f"RankUp experiments on port {port}: /exp/  (log: exp/log.jsonl)")
    http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
