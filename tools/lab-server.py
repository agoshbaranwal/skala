#!/usr/bin/env python3
"""The experiments' server: serves this folder to phones on the Wi-Fi, with no
caching, and keeps the lab's log. Every game sends small events (which version,
how long, the score, whether Share was pressed) to POST /log; they are written to
exp/log.jsonl, one per line. Nothing personal goes in the log: no addresses, no
names; a device is a random code made on that device.

It also keeps the RankUps people make in "Make your own" (exp/made.json), so a
link can be short and every RankUp has a scoreboard:

    POST /api/made                {q, a: [answers, number 1 first], n, dev}  -> {code}
    GET  /api/made/<code>?dev=..  -> {q, a, n, mine, plays: [{name, score, of, table}]}
    POST /api/played              {code, dev, name, score, of, table}         -> {plays}
    GET  /api/made-summary        -> counts only, for the Results page

The names on a scoreboard are what players typed for their friends to see. They
stay in exp/made.json on this Mac (never in git, never in the log).

    python3 tools/lab-server.py 5192          (then open http://<this Mac>:5192/exp/)
"""
import http.server, json, os, random, sys, threading, time
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# LAB_DATA points a test run at a folder of its own, so it never touches the real counts.
DATA = os.environ.get("LAB_DATA") or os.path.join(ROOT, "exp")
LOG = os.path.join(DATA, "log.jsonl")
MADE = os.path.join(DATA, "made.json")
KEYS = {"v", "t", "dev", "at", "ms", "ok", "score", "dur", "daily", "link", "made", "table"}
LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"   # no 0/o, 1/l/i: easy to read out
LOCK = threading.Lock()

def text(v, most):
    return v.strip()[:most] if isinstance(v, str) else ""

def load():
    try:
        with open(MADE) as f: return json.load(f)
    except (OSError, ValueError):
        return {}

def save(all_):
    tmp = MADE + ".tmp"
    with open(tmp, "w") as f: json.dump(all_, f, ensure_ascii=False, indent=1)
    os.replace(tmp, MADE)

def board(m):
    plays = sorted(m.get("plays", []), key=lambda p: (-p["score"], p["at"]))
    return [{"name": p["name"], "score": p["score"], "of": p["of"], "table": p.get("table", False), "me": False, "dev": p["dev"]} for p in plays]

def public(m, dev):
    rows = board(m)
    for r in rows:
        r["me"] = bool(dev) and r.pop("dev") == dev and not r["table"]
        r.pop("dev", None)
    return {"q": m["q"], "a": m["a"], "n": m["n"], "mine": bool(dev) and m["dev"] == dev, "plays": rows}

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def body(self):
        n = min(int(self.headers.get("Content-Length") or 0), 8000)
        try: return json.loads(self.rfile.read(n) or b"{}")
        except ValueError: return {}

    def json_out(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path.startswith("/api/made/"):
            code = u.path.rsplit("/", 1)[-1]
            dev = text(parse_qs(u.query).get("dev", [""])[0], 20)
            with LOCK: m = load().get(code)
            return self.json_out(public(m, dev) if m else {"error": "not found"}, 200 if m else 404)
        if u.path == "/api/made-summary":
            with LOCK: all_ = load()
            plays = [p for m in all_.values() for p in m.get("plays", [])]
            return self.json_out({
                "made": len(all_), "makers": len({m["dev"] for m in all_.values()}),
                "played": sum(1 for m in all_.values() if m.get("plays")),
                "byLink": sum(1 for p in plays if not p.get("table")), "atTable": sum(1 for p in plays if p.get("table")),
                "named": sum(1 for p in plays if p["name"]),
            })
        return super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path == "/log":
            ev = self.body()
            ev = {k: v for k, v in ev.items() if k in KEYS and isinstance(v, (str, int, float, bool))}
            ev["got"] = int(time.time() * 1000)
            try:
                with LOCK, open(LOG, "a") as f: f.write(json.dumps(ev) + "\n")
            except OSError:
                pass
            self.send_response(204); self.end_headers(); return
        if path == "/api/made":
            b = self.body()
            q, n, dev = text(b.get("q"), 80), text(b.get("n"), 20), text(b.get("dev"), 20)
            a = [text(x, 30) for x in b.get("a", [])] if isinstance(b.get("a"), list) else []
            if not q or not dev or not 4 <= len(a) <= 6 or not all(a) or len({x.lower() for x in a}) != len(a):
                return self.json_out({"error": "a question and 4 to 6 different answers"}, 400)
            with LOCK:
                all_ = load()
                code = "".join(random.choice(LETTERS) for _ in range(5))
                while code in all_: code = "".join(random.choice(LETTERS) for _ in range(5))
                all_[code] = {"q": q, "a": a, "n": n, "dev": dev, "at": int(time.time() * 1000), "plays": []}
                save(all_)
            return self.json_out({"code": code})
        if path == "/api/played":
            b = self.body()
            code, dev, name = text(b.get("code"), 10), text(b.get("dev"), 20), text(b.get("name"), 20)
            table = b.get("table") is True
            score, of = b.get("score"), b.get("of")
            if not dev or not isinstance(score, int) or not isinstance(of, int) or not 0 <= score <= of <= 6:
                return self.json_out({"error": "bad play"}, 400)
            with LOCK:
                all_ = load()
                m = all_.get(code)
                if not m: return self.json_out({"error": "not found"}, 404)
                # One row per phone; at the table (one phone, many people) one row per name.
                same = (lambda p: p["dev"] == dev and p.get("table") and p["name"].lower() == name.lower()) if table else (lambda p: p["dev"] == dev and not p.get("table"))
                old = next((p for p in m["plays"] if same(p)), None)
                if old: old.update({"name": name, "score": score, "of": of})
                else: m["plays"].append({"dev": dev, "name": name, "score": score, "of": of, "table": table, "at": int(time.time() * 1000)})
                save(all_)
            return self.json_out({"plays": public(m, dev)["plays"]})
        self.send_error(404)

    def log_message(self, *args):  # no addresses in the Terminal either
        pass

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5192
    os.chdir(ROOT)
    print(f"RankUp experiments on port {port}: /exp/  (log: exp/log.jsonl, made: exp/made.json)")
    http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
