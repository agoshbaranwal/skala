#!/usr/bin/env python3
"""The Mac's stand-in for Supabase, so the whole game (Settle it, signing in, saved
progress, the counts) can be played on a phone and tested before the real project
exists. It speaks the same calls the game makes to Supabase, over the same database
file (supabase/migrations), on the Mac's own Postgres:

    POST /rest/v1/rpc/<function>     the game's calls, as the public role or a signed-in player
    POST /auth/v1/otp                "email me a link": the link lands in /dev/mailbox, not an inbox
    GET  /auth/v1/verify             the link itself: back to the game, signed in
    GET  /auth/v1/authorize          "Continue with Google": a stand-in page, no Google involved
    POST /auth/v1/token              a fresh sign-in token
    POST /auth/v1/logout

and serves the game itself on a second port, with config.js pointing at the first:

    python3 tools/dev-cloud/server.py [--fresh]     game on :5194, server on :5195
    open http://<this Mac>:5194/  (sign-in emails at http://<this Mac>:5195/dev/mailbox)

Standard library only (no packages): each call runs through psql. Names typed by players
stay on this Mac. Never used online."""
import base64, hashlib, hmac, html, http.server, json, os, re, secrets, socketserver, subprocess, sys, threading, time
from urllib.parse import urlparse, parse_qs, quote, urlencode

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.environ.get("DEV_DB", "triviw_dev")
GAME_PORT = int(os.environ.get("DEV_GAME_PORT", "5194"))
CLOUD_PORT = int(os.environ.get("DEV_CLOUD_PORT", "5195"))
ANON_KEY = "dev-anon-key"
TTL = int(os.environ.get("DEV_TOKEN_TTL", "3600"))
SECRET = (os.environ.get("DEV_JWT_SECRET") or secrets.token_hex(24)).encode()
KEYFILE = os.path.join(HERE, ".counts-key")
LOCK = threading.Lock()
MAILBOX = []          # sign-in emails, newest last
LINKS = {}            # one-time sign-in link tokens -> (email, created)
REFRESH = {}          # refresh token -> user id
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def psql(sql, variables=None, db=DB):
    """Runs SQL through psql; returns (ok, stdout or the error's message)."""
    cmd = ["psql", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-d", db]
    for k, v in (variables or {}).items():
        cmd += ["-v", k + "=" + v]
    r = subprocess.run(cmd, input=sql, capture_output=True, text=True)
    if r.returncode == 0:
        return True, r.stdout.strip()
    m = re.search(r"ERROR:\s+(.*)", r.stderr)
    return False, (m.group(1).strip() if m else r.stderr.strip())


def setup(fresh):
    exists = subprocess.run(["psql", "-X", "-At", "-d", "postgres", "-c", "select 1 from pg_database where datname = '%s'" % DB.replace("'", "")], capture_output=True, text=True).stdout.strip() == "1"
    if fresh and exists:
        subprocess.run(["dropdb", DB], check=True)
        exists = False
    if not exists:
        subprocess.run(["createdb", DB], check=True)
        for f in [os.path.join(HERE, "bootstrap.sql")] + sorted(os.path.join(ROOT, "supabase", "migrations", x) for x in os.listdir(os.path.join(ROOT, "supabase", "migrations")) if x.endswith(".sql")):
            ok, out = psql(open(f).read())
            if not ok:
                sys.exit("setup failed in " + f + ": " + out)
    # The counts page's key: made once, kept in a file that git ignores, never printed.
    key = os.environ.get("DEV_COUNTS_KEY")
    if not key:
        if os.path.exists(KEYFILE):
            key = open(KEYFILE).read().strip()
        else:
            key = secrets.token_urlsafe(18)
            with open(KEYFILE, "w") as f:
                f.write(key + "\n")
    psql("insert into private.settings (k, v) values ('counts', :'key') on conflict (k) do update set v = excluded.v;", {"key": key})


ARGS = {}  # function name -> [(argument, type)]
SETS = {}  # function name -> returns a set of rows (sent back as a list, as PostgREST does)


def load_args():
    ok, out = psql("""select p.proname, p.proretset, coalesce(array_to_string(p.proargnames, ','), ''),
                      coalesce((select string_agg(format_type(t, null), ',' order by o) from unnest(p.proargtypes) with ordinality as x(t, o)), '')
                      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public';""")
    for line in out.splitlines():
        name, many, argn, argt = line.split("|")
        # A function can have an older and a newer version (count_event, room_update): know every argument either takes,
        # so a call names exactly the ones it was given and Postgres picks the version that fits.
        args = list(zip(argn.split(","), argt.split(","))) if argn else []
        have = ARGS.get(name, [])
        ARGS[name] = have + [a for a in args if a[0] not in [h[0] for h in have]]
        SETS[name] = many == "t"


def b64(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def jwt(claims):
    head = b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = b64(json.dumps(claims).encode())
    sig = b64(hmac.new(SECRET, (head + "." + body).encode(), hashlib.sha256).digest())
    return head + "." + body + "." + sig


def read_jwt(token):
    try:
        head, body, sig = token.split(".")
        good = b64(hmac.new(SECRET, (head + "." + body).encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(good, sig):
            return None
        c = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
        return c if c.get("exp", 0) > time.time() else None
    except Exception:
        return None


def user_for(email):
    ok, out = psql("insert into auth.users (email) values (lower(:'e')) on conflict (email) do update set email = excluded.email returning id;", {"e": email})
    return out.splitlines()[0] if ok and out else None


def tokens_for(uid, email):
    now = int(time.time())
    access = jwt({"sub": uid, "role": "authenticated", "aud": "authenticated", "email": email, "iat": now, "exp": now + TTL})
    refresh = secrets.token_urlsafe(24)
    with LOCK:
        REFRESH[refresh] = (uid, email)
    return {"access_token": access, "refresh_token": refresh, "expires_in": TTL, "token_type": "bearer", "user": {"id": uid, "email": email}}


def back_with(redirect, t, kind):
    frag = urlencode({"access_token": t["access_token"], "expires_in": t["expires_in"], "refresh_token": t["refresh_token"], "token_type": "bearer", "type": kind})
    return redirect.split("#")[0] + "#" + frag


class Cloud(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):  # no addresses or names in the Terminal
        pass

    def cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "apikey, authorization, content-type, x-client-info, prefer")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

    def out(self, code, obj=None, ctype="application/json; charset=utf-8", headers=None):
        data = b"" if obj is None else (obj if isinstance(obj, bytes) else (obj.encode() if isinstance(obj, str) else json.dumps(obj).encode()))
        self.send_response(code)
        self.cors()
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        if data:
            self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if data:
            self.wfile.write(data)

    def body(self):
        n = min(int(self.headers.get("Content-Length") or 0), 2_000_000)
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return None

    def do_OPTIONS(self):
        self.out(204)

    def base(self):
        return "http://" + (self.headers.get("Host") or "127.0.0.1:%d" % CLOUD_PORT)

    def do_GET(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if u.path == "/auth/v1/verify":
            redirect = q.get("redirect_to", "/")
            with LOCK:
                got = LINKS.pop(q.get("token", ""), None)
            if not got or time.time() - got[1] > 3600:
                return self.out(303, headers={"Location": redirect.split("#")[0] + "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired"})
            uid = user_for(got[0])
            return self.out(303, headers={"Location": back_with(redirect, tokens_for(uid, got[0]), "magiclink")})
        if u.path == "/auth/v1/authorize":
            if q.get("provider") != "google":
                return self.out(400, {"error": "provider not enabled"})
            r = html.escape(q.get("redirect_to", "/"), quote=True)
            page = ("<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>Stand-in for Google</title>"
                    "<body style='font-family:system-ui;max-width:420px;margin:40px auto;padding:0 16px'>"
                    "<h1 style='font-size:22px'>Stand-in for Google sign-in</h1><p>This is the Mac's test server. Online, this page is Google's.</p>"
                    "<form action='/dev/google'><input type=hidden name=redirect_to value='" + r + "'>"
                    "<input name=email type=email required value='player@example.com' style='font-size:16px;width:100%;padding:10px;margin:8px 0'>"
                    "<button style='font-size:16px;padding:10px 16px'>Sign in</button></form></body>")
            return self.out(200, page, "text/html; charset=utf-8")
        if u.path == "/dev/google":
            email = q.get("email", "").strip().lower()
            if not EMAIL_RE.match(email):
                return self.out(400, "Type an email address.", "text/plain")
            uid = user_for(email)
            return self.out(303, headers={"Location": back_with(q.get("redirect_to", "/"), tokens_for(uid, email), "signup")})
        if u.path == "/auth/v1/user":
            c = read_jwt((self.headers.get("Authorization") or "")[7:])
            return self.out(200, {"id": c["sub"], "email": c.get("email")}) if c and c.get("sub") else self.out(401, {"msg": "invalid JWT"})
        if u.path == "/dev/mailbox.json":
            with LOCK:
                return self.out(200, list(reversed(MAILBOX)))
        if u.path == "/dev/mailbox":
            with LOCK:
                rows = "".join("<li><b>" + html.escape(m["to"]) + "</b> · " + time.strftime("%H:%M:%S", time.localtime(m["at"])) + "<br><a href='" + html.escape(m["link"], quote=True) + "'>Sign in to Triviw</a></li>" for m in reversed(MAILBOX))
            return self.out(200, "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>Mailbox</title><body style='font-family:system-ui;max-width:560px;margin:30px auto;padding:0 16px'><h1>Sign-in emails (this Mac only)</h1><ul>" + (rows or "<li>None yet.</li>") + "</ul>", "text/html; charset=utf-8")
        self.out(404, {"message": "not found"})

    def do_POST(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if self.headers.get("apikey") != ANON_KEY:
            return self.out(401, {"message": "No API key found in request"})
        b = self.body()
        if b is None:
            return self.out(400, {"message": "bad json"})
        if u.path.startswith("/rest/v1/rpc/"):
            return self.rpc(u.path.rsplit("/", 1)[-1], b)
        if u.path == "/auth/v1/otp":
            email = str(b.get("email", "")).strip().lower()
            if not EMAIL_RE.match(email):
                return self.out(400, {"msg": "Unable to validate email address: invalid format"})
            token = secrets.token_urlsafe(18)
            link = self.base() + "/auth/v1/verify?" + urlencode({"token": token, "type": "magiclink", "redirect_to": q.get("redirect_to", "/")})
            with LOCK:
                LINKS[token] = (email, time.time())
                MAILBOX.append({"to": email, "link": link, "at": time.time()})
                try:
                    with open(os.path.join(HERE, "mailbox.jsonl"), "a") as f:
                        f.write(json.dumps({"to": email, "link": link, "at": int(time.time())}) + "\n")
                except OSError:
                    pass
            return self.out(200, {})
        if u.path == "/auth/v1/token":
            if q.get("grant_type") != "refresh_token":
                return self.out(400, {"error": "unsupported_grant_type"})
            with LOCK:
                got = REFRESH.pop(str(b.get("refresh_token", "")), None)
            if not got:
                return self.out(400, {"error": "invalid_grant", "error_description": "Invalid Refresh Token"})
            return self.out(200, tokens_for(*got))
        if u.path == "/auth/v1/logout":
            c = read_jwt((self.headers.get("Authorization") or "")[7:])
            if c:
                with LOCK:
                    for k in [k for k, v in REFRESH.items() if v[0] == c.get("sub")]:
                        REFRESH.pop(k, None)
            return self.out(204)
        self.out(404, {"message": "not found"})

    def rpc(self, fn, args):
        if fn not in ARGS:
            return self.out(404, {"code": "PGRST202", "message": "Could not find the function public." + fn})
        auth = (self.headers.get("Authorization") or "")[7:]
        claims = {"role": "anon"}
        if auth and auth != ANON_KEY:
            c = read_jwt(auth)
            if not c:
                return self.out(401, {"code": "PGRST301", "message": "JWT expired"})
            claims = c
        role = "authenticated" if claims.get("role") == "authenticated" else "anon"
        parts = []
        for name, typ in ARGS[fn]:
            if name not in args:
                continue
            if typ == "jsonb":
                parts.append("%s => (:'a'::jsonb -> '%s')" % (name, name))
            else:
                parts.append("%s => (:'a'::jsonb ->> '%s')::%s" % (name, name, typ))
        sql = ("begin;\nset local role %s;\nselect set_config('request.jwt.claims', :'c', true);\n" % role) + \
              (("select coalesce(jsonb_agg(t), '[]'::jsonb)::text from public.%s(%s) t;\ncommit;\n" if SETS.get(fn) else
                "select coalesce(to_jsonb(public.%s(%s))::text, 'null');\ncommit;\n") % (fn, ", ".join(parts)))
        ok, out = psql(sql, {"a": json.dumps(args), "c": json.dumps(claims)})
        if not ok:
            code = 409 if out == "taken" else 404 if out == "gone" else 403 if out in ("no", "signed out") or "permission denied" in out else 400
            return self.out(code, {"code": "P0001", "details": None, "hint": None, "message": out})
        lines = [x for x in out.splitlines() if x and x != "COMMIT"]
        return self.out(200, lines[-1] if lines else "null")


class Game(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if urlparse(self.path).path == "/config.js":
            host = (self.headers.get("Host") or "127.0.0.1").rsplit(":", 1)[0]
            cfg = {"url": "http://%s:%d" % (host, CLOUD_PORT), "key": ANON_KEY}
            try:
                for line in open(os.path.join(ROOT, ".env.local")):
                    if line.startswith("TRIVIW_VAPID_PUBLIC="): cfg["vapid"] = line.split("=", 1)[1].strip()
            except OSError:
                pass
            data = ("window.TRIVIW_CLOUD = " + json.dumps(cfg) + ";\n").encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()


class Threads(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    setup("--fresh" in sys.argv)
    load_args()
    bind = os.environ.get("DEV_BIND", "0.0.0.0")
    cloud = Threads((bind, CLOUD_PORT), Cloud)
    threading.Thread(target=cloud.serve_forever, daemon=True).start()
    print("Triviw stand-in: game on :%d, server on :%d, database %s" % (GAME_PORT, CLOUD_PORT, DB), flush=True)
    Threads((bind, GAME_PORT), Game).serve_forever()
