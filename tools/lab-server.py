#!/usr/bin/env python3
"""The experiments' server: serves this folder to phones on the Wi-Fi, with no
caching, and keeps the lab's log. Every game sends small events (which version,
how long, the score, whether Share was pressed) to POST /log; they are written to
exp/log.jsonl, one per line. Nothing personal goes in the log: no addresses, no
names; a device is a random code made on that device.

It also keeps the debates people start in "Settle it" (exp/debates.json), so a
link can be short and everyone who ranks lands in one result:

    POST /api/debate        {q, items: [3-6], dev, name, order}   -> the debate as this phone may see it
    GET  /api/debate/<code>?dev=..                                 -> the same
    POST /api/rank          {code, dev, name, order, table}        -> the same
    GET  /api/debate-summary                                       -> counts only, for the Results page

An order lists the items' numbers, the top one first. Nobody sees anyone's order
until their own phone has ranked: before that a phone gets the question, the
items and the names of who has ranked, never the orders. The names are what
people typed for their group to see. They stay in exp/debates.json on this Mac
(never in git, never in the log).

    python3 tools/lab-server.py 5192          (then open http://<this Mac>:5192/exp/)
"""
import http.server, json, os, random, sys, threading, time
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# LAB_DATA points a test run at a folder of its own, so it never touches the real counts.
DATA = os.environ.get("LAB_DATA") or os.path.join(ROOT, "exp")
LOG = os.path.join(DATA, "log.jsonl")
DEBATES = os.path.join(DATA, "debates.json")
KEYS = {"v", "t", "dev", "at", "ms", "ok", "score", "dur", "daily", "link", "made", "table", "what", "n"}
LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"   # no 0/o, 1/l/i: easy to read out
LOCK = threading.Lock()

def text(v, most):
    return v.strip()[:most] if isinstance(v, str) else ""

def load():
    try:
        with open(DEBATES) as f: return json.load(f)
    except (OSError, ValueError):
        return {}

def save(all_):
    tmp = DEBATES + ".tmp"
    with open(tmp, "w") as f: json.dump(all_, f, ensure_ascii=False, indent=1)
    os.replace(tmp, DEBATES)

def an_order(v, n):
    """The items' numbers, each once: [2, 0, 1] means item 2 on top."""
    return isinstance(v, list) and len(v) == n and sorted(x for x in v if isinstance(x, int) and not isinstance(x, bool)) == list(range(n))

def view(d, dev):
    """The debate as one phone may see it: the orders only once that phone has ranked."""
    ranks = d["ranks"]
    seen = bool(dev) and any(r["dev"] == dev for r in ranks)
    out = {"q": d["q"], "items": d["items"], "n": d["n"], "mine": bool(dev) and d["dev"] == dev,
           "count": len(ranks), "names": [r["name"] for r in ranks], "ranked": seen}
    if seen:
        out["ranks"] = [{"name": r["name"], "order": r["order"], "table": r["table"], "me": r["dev"] == dev and not r["table"]} for r in ranks]
    return out

def taken(d, name, dev, table):
    """Someone else in this debate already goes by this name. The same phone ranking
    again (or the same name again at that phone's table) is the same person."""
    return any(r["name"].lower() == name.lower() and not (r["dev"] == dev and r["table"] == table) for r in d["ranks"])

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
        if u.path.startswith("/api/debate/"):
            code = u.path.rsplit("/", 1)[-1]
            dev = text(parse_qs(u.query).get("dev", [""])[0], 20)
            with LOCK: d = load().get(code)
            return self.json_out(view(d, dev) if d else {"error": "not found"}, 200 if d else 404)
        if u.path == "/api/debate-summary":
            with LOCK: all_ = load()
            ds = list(all_.values())
            people = sorted(len(d["ranks"]) for d in ds)
            return self.json_out({
                "debates": len(ds), "makers": len({d["dev"] for d in ds}),
                "two": sum(1 for x in people if x >= 2), "three": sum(1 for x in people if x >= 3),
                "people": people[len(people) // 2] if people else 0,
                "byLink": sum(1 for d in ds for r in d["ranks"][1:] if not r["table"]),
                "atTable": sum(1 for d in ds for r in d["ranks"] if r["table"]),
                "own": sum(1 for d in ds if d.get("own")),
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
        if path == "/api/debate":
            b = self.body()
            q, name, dev = text(b.get("q"), 80), text(b.get("name"), 20), text(b.get("dev"), 20)
            items = [text(x, 30) for x in b.get("items", [])] if isinstance(b.get("items"), list) else []
            if not q or not dev or not name or not 3 <= len(items) <= 6 or not all(items) or len({x.lower() for x in items}) != len(items) or not an_order(b.get("order"), len(items)):
                return self.json_out({"error": "a question, 3 to 6 different items, a name and an order"}, 400)
            with LOCK:
                all_ = load()
                code = "".join(random.choice(LETTERS) for _ in range(5))
                while code in all_: code = "".join(random.choice(LETTERS) for _ in range(5))
                now = int(time.time() * 1000)
                all_[code] = {"q": q, "items": items, "n": name, "dev": dev, "at": now, "own": b.get("own") is True,
                              "ranks": [{"dev": dev, "name": name, "order": b["order"], "table": False, "at": now}]}
                save(all_)
                out = view(all_[code], dev)
            out["code"] = code
            return self.json_out(out)
        if path == "/api/rank":
            b = self.body()
            code, dev, name = text(b.get("code"), 10), text(b.get("dev"), 20), text(b.get("name"), 20)
            table = b.get("table") is True
            with LOCK:
                all_ = load()
                d = all_.get(code)
                if not d: return self.json_out({"error": "not found"}, 404)
                if not dev or not name or not an_order(b.get("order"), len(d["items"])):
                    return self.json_out({"error": "a name and an order"}, 400)
                if taken(d, name, dev, table):
                    return self.json_out({"error": "name taken"}, 409)
                # One order per phone; at the table (one phone, many people) one per name.
                same = (lambda r: r["dev"] == dev and r["table"] and r["name"].lower() == name.lower()) if table else (lambda r: r["dev"] == dev and not r["table"])
                old = next((r for r in d["ranks"] if same(r)), None)
                if old: old.update({"name": name, "order": b["order"]})
                else: d["ranks"].append({"dev": dev, "name": name, "order": b["order"], "table": table, "at": int(time.time() * 1000)})
                if not table and d["dev"] == dev: d["n"] = name
                save(all_)
                out = view(d, dev)
            return self.json_out(out)
        self.send_error(404)

    def log_message(self, *args):  # no addresses in the Terminal either
        pass

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5192
    os.chdir(ROOT)
    print(f"RankUp experiments on port {port}: /exp/  (log: exp/log.jsonl, debates: exp/debates.json)")
    http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
