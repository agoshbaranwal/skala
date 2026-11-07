#!/usr/bin/env python3
"""Checks for experiment E, Make your own (round 2): making one, a friend's link,
the scoreboard, pass the phone, and the long-link fallback. Runs its own lab
server on a free port with its own data folder, so the real counts (exp/log.jsonl,
exp/made.json) are never touched.

    python3 test/exp_make.py
"""
import base64, json, os, shutil, socket, subprocess, sys, tempfile, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from cdp import Chrome  # noqa: E402

passed, failed = 0, []
def check(ok, what):
    global passed
    if ok: passed += 1; print("  ok  " + what)
    else: failed.append(what); print("  FAIL: " + what)

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

PORT = free_port()
BASE = f"http://127.0.0.1:{PORT}/exp/make.html"
DATA = tempfile.mkdtemp(prefix="rankup-lab-test-")
server = subprocess.Popen([sys.executable, os.path.join(ROOT, "tools", "lab-server.py"), str(PORT)], env=dict(os.environ, LAB_DATA=DATA),
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def api(path):
    with urllib.request.urlopen(f"http://127.0.0.1:{PORT}{path}") as r: return json.load(r)

def as_phone(c, dev, url=BASE):
    """A different phone: its own device code and nothing remembered."""
    c.goto(url, settle=0.2)
    c.eval(f"Object.keys(localStorage).filter(k => k.startsWith('lab:')).forEach(k => localStorage.removeItem(k)); localStorage.setItem('lab:device', {json.dumps(dev)}); return 1")
    c.goto(url, settle=0.6)

def text(c, sel):
    return c.eval(f"const e = document.querySelector({json.dumps(sel)}); return e ? e.textContent : null")

def press(c, words):
    ok = c.eval(f"const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === {json.dumps(words)}); if (!b) return false; b.click(); return true")
    if not ok: raise RuntimeError("no button " + words)
    time.sleep(0.25)

def items(c): return c.eval("return [...document.querySelectorAll('.item')].map(b => b.textContent.replace(/^\\d+/, ''))")

def tap_in(c, names):
    for n in names:
        c.eval(f"[...document.querySelectorAll('.item')].find(b => b.textContent.replace(/^\\d+/, '') === {json.dumps(n)}).click(); return 1")
        time.sleep(0.05)

def no_sideways(c, what):
    w = c.eval("return [document.documentElement.scrollWidth, document.documentElement.clientWidth]")
    check(w[0] <= w[1], f"{what}: nothing sticks out sideways {w}")

def type_into(c, sel, words):
    c.eval(f"document.querySelector({json.dumps(sel)}).focus(); return 1")
    c.send("Input.insertText", text=words); time.sleep(0.15)

try:
    t0 = time.time()
    while time.time() - t0 < 6:
        try: urllib.request.urlopen(f"http://127.0.0.1:{PORT}/exp/", timeout=0.5); break
        except OSError: time.sleep(0.1)
    with Chrome(390, 844, mobile=True) as c:
        # ---- making one ----
        as_phone(c, "maker001")
        check(text(c, "h1") == "Make a RankUp", "the page opens on making one")
        no_sideways(c, "maker")
        press(c, "Next: put them in order")
        check("question" in (text(c, ".err") or ""), f"Next with nothing asks for a question ({text(c, '.err')!r})")
        c.eval("[...document.querySelectorAll('.chip')].find(b => b.textContent === \"Who's the oldest in our group?\").click(); return 1")
        check(c.eval("return document.querySelector('input[aria-label=\"Your question\"]').value") == "Who's the oldest in our group?", "an idea fills the question")
        type_into(c, "input[aria-label='Type an answer']", "Riya, Kabir, Sam,")
        chips = c.eval("return [...document.querySelectorAll('.chip.dark')].map(b => b.firstChild.textContent)")
        check(chips == ["Riya", "Kabir", "Sam"], f"typing with commas makes one answer each {chips}")
        press(c, "Next: put them in order")
        check(text(c, ".err") == "Add 1 more answer.", f"three answers are one short ({text(c, '.err')!r})")
        type_into(c, "input[aria-label='Type an answer']", "riya"); press(c, "Add")
        check("already there" in (text(c, ".err") or "") and len(c.eval("return document.querySelectorAll('.chip.dark')")) == 3, "the same answer twice is refused")
        type_into(c, "input[aria-label='Type an answer']", "Me"); press(c, "Add")
        type_into(c, "input[aria-label='Type an answer']", "Dev, Asha, Zoya")
        n = c.eval("return document.querySelectorAll('.chip.dark').length")
        check(n == 6 and c.eval("return document.querySelector('input[aria-label=\"Type an answer\"]').disabled"), f"six is the most; the box closes ({n})")
        check("Zoya" in (text(c, ".err") or ""), f"an answer past the sixth is named as left out ({text(c, '.err')!r})")
        c.eval("[...document.querySelectorAll('.chip.dark')].find(b => b.firstChild.textContent === 'Asha').click(); return 1"); time.sleep(0.1)
        check(c.eval("return [...document.querySelectorAll('.chip.dark')].map(b => b.firstChild.textContent)") == ["Riya", "Kabir", "Sam", "Me", "Dev"], "tapping an answer takes it off")
        c.goto(BASE, settle=0.6)
        check(c.eval("return document.querySelectorAll('.chip.dark').length") == 5, "a half-made RankUp is still there after a reload")
        press(c, "Next: put them in order")
        check(text(c, "h1") == "Who's the oldest in our group?", "Next shows the answers to put in order")
        no_sideways(c, "order")
        press(c, "Done")
        check(text(c, ".err") == "Tap all 5 in order first.", "Done before every answer has a number says so")
        truth_typed = ["Kabir", "Me", "Dev", "Riya", "Sam"]
        tap_in(c, ["Dev", "Riya"]); tap_in(c, ["Dev"])
        check(c.eval("return [...document.querySelectorAll('.item[data-rank]')].map(b => b.textContent)") == ["1Riya"], "tapping a numbered answer takes its number back, and the rest move up")
        tap_in(c, ["Riya"]); tap_in(c, truth_typed)
        type_into(c, "input[aria-label^='Your first name']", "Asha")
        press(c, "Done"); time.sleep(0.6)
        code = c.eval("return new URLSearchParams(location.search).get('c')")
        check(bool(code) and len(code) == 5, f"the RankUp gets a short code ({code})")
        link = c.eval("return document.querySelector('.preview .u').textContent")
        check(len(link) < 50, f"the link is short ({link})")
        truth = ["Kabir", "Asha", "Dev", "Riya", "Sam"]
        check(api(f"/api/made/{code}")["a"] == truth, "the answer is the maker's order, and Me became the maker's name")
        check("No one yet" in text(c, ".board"), "the scoreboard starts empty")
        no_sideways(c, "send")

        # ---- a friend's link ----
        url = f"{BASE}?c={code}"
        as_phone(c, "friend01", url)
        check("Asha made this for you" in (text(c, ".banner") or ""), f"the friend sees who made it ({text(c, '.banner')!r})")
        shown = items(c)
        check(sorted(shown) == sorted(truth) and shown != truth, f"the friend gets the answers mixed up, never in the answer's order {shown}")
        as_phone(c, "friend02", url)
        check(items(c) == shown, "every friend gets the same mixed-up order")
        tap_in(c, truth); time.sleep(0.8)
        check(text(c, ".big") == "5 of 5" and "Every one right" in text(c, ".lead"), f"all in the maker's order is 5 of 5 ({text(c, '.big')})")
        rows = c.eval("return [...document.querySelectorAll('.board .row')].map(r => r.textContent)")
        check(rows == ["Someone (you)5 of 5"], f"the play is on the scoreboard at once {rows}")
        type_into(c, ".namebox input", "Kabir"); press(c, "Add me"); time.sleep(0.4)
        rows = c.eval("return [...document.querySelectorAll('.board .row')].map(r => r.textContent)")
        check(rows == ["Kabir (you)5 of 5"], f"Add me puts the name on it {rows}")
        c.goto(url, settle=0.6)
        check(text(c, ".big") == "5 of 5" and not c.eval("return !!document.querySelector('.item[aria-pressed]')"), "opening the link again shows the result; it can't be played twice")
        as_phone(c, "friend03", url)
        tap_in(c, list(reversed(truth))); time.sleep(0.8)
        score = text(c, ".big")
        misses = c.eval("return [...document.querySelectorAll('.item.miss small')].map(s => s.textContent)")
        check(score == "1 of 5" and len(misses) == 4 and misses[0] == "You said Sam", f"a wrong order shows what you said ({score}, {misses[:2]})")
        rows = c.eval("return [...document.querySelectorAll('.board .row')].map(r => r.textContent)")
        check(rows[0].startswith("Kabir") and rows[1].startswith("Someone (you)"), f"the scoreboard is best first {rows}")
        press(c, "Make one back")
        check(text(c, ".banner") == "Make one for Asha to play." and text(c, "h1") == "Make a RankUp", "Make one back starts a new one, for the maker")
        no_sideways(c, "result")

        # ---- the maker, and pass the phone ----
        c.goto(BASE, settle=0.2)
        c.eval("localStorage.setItem('lab:device', 'maker001'); localStorage.setItem('lab:make:mine', JSON.stringify([" + json.dumps(code) + "])); localStorage.setItem('lab:make:name', '\"Asha\"'); return 1")
        c.goto(url, settle=0.8)
        check(text(c, "h1") == "Ready to send", "the maker's own link opens the maker's page, not the game")
        rows = c.eval("return [...document.querySelectorAll('.board .row')].map(r => r.textContent)")
        check(len(rows) == 2 and rows[0] == "Kabir5 of 5", f"the maker sees everyone who played {rows}")
        press(c, "Play here: pass the phone")
        names = c.eval("return [...document.querySelectorAll('.chips .chip')].map(b => b.textContent)")
        check("Riya" in names and "Asha" not in names, f"the table offers the answers' names, not the maker's {names}")
        c.eval("[...document.querySelectorAll('.chips .chip')].find(b => b.textContent === 'Riya').click(); return 1"); time.sleep(0.2)
        check(text(c, ".pill") == "Riya's turn", "a turn says whose it is")
        tap_in(c, ["Kabir", "Asha", "Dev", "Sam", "Riya"]); time.sleep(0.6)
        check(text(c, ".big") == "3 of 5" and not c.eval("return !!document.querySelector('.item')"), "after a turn, the score shows and the answer stays hidden")
        press(c, "Pass to the next person")
        check("Riya" not in c.eval("return [...document.querySelectorAll('.chips .chip')].map(b => b.textContent)"), "someone who has played isn't offered again")
        type_into(c, ".namebox input", "Sam"); press(c, "Start")
        tap_in(c, truth); time.sleep(0.6)
        press(c, "Everyone's done: show the answer")
        ans = c.eval("return [...document.querySelectorAll('.item')].map(b => b.textContent.replace(/^\\d+/, ''))")
        check(ans == truth and text(c, ".lead") == "Sam knows best.", f"the end shows the answer and who knows best ({text(c, '.lead')!r})")
        press(c, "Done"); time.sleep(0.6)
        rows = c.eval("return [...document.querySelectorAll('.board .row')].map(r => r.textContent)")
        check(len(rows) == 4 and sum("at the table" in r for r in rows) == 2, f"table plays join the scoreboard, marked {rows}")
        s = api("/api/made-summary")
        check(s == {"made": 1, "makers": 1, "played": 1, "byLink": 2, "atTable": 2, "named": 3}, f"the Results counts add up {s}")

        # ---- no lab server: the long link still plays ----
        packed = base64.urlsafe_b64encode(json.dumps({"q": "Best film?", "a": ["A", "B", "C", "D"], "n": "Zed"}).encode()).decode().rstrip("=")
        as_phone(c, "friend09", f"{BASE}?m={packed}")
        check(text(c, "h1") == "Best film?" and len(items(c)) == 4, "a long link plays without the server")
        tap_in(c, ["A", "B", "C", "D"]); time.sleep(0.6)
        check(text(c, ".big") == "4 of 4" and not c.eval("return !!document.querySelector('.board')"), "with no server there is a score but no scoreboard")
        as_phone(c, "friend10", f"{BASE}?c=zzzzz")
        check(text(c, "h1") == "This RankUp isn't here", "a code that doesn't exist says so")

        # ---- the log: names never go in it ----
        log = [json.loads(l) for l in open(os.path.join(DATA, "log.jsonl"))]
        kinds = {(e["t"], bool(e.get("made")), bool(e.get("link")), bool(e.get("table"))) for e in log if e["v"] == "make"}
        check(("end", True, False, False) in kinds and ("end", False, True, False) in kinds and ("end", False, False, True) in kinds, "the log counts made, link and table games")
        raw = open(os.path.join(DATA, "log.jsonl")).read()
        check(not any(n in raw for n in ("Kabir", "Asha", "Riya", "oldest")), "no names or questions in the log")

    with Chrome(320, 640, mobile=True) as c:
        as_phone(c, "small01")
        no_sideways(c, "320 maker")
        as_phone(c, "small02", f"{BASE}?c={code}")
        no_sideways(c, "320 friend")
finally:
    server.kill()
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{passed} checks passed, {len(failed)} failed")
for f in failed: print("  - " + f)
sys.exit(1 if failed else 0)
