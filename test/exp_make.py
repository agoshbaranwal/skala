#!/usr/bin/env python3
"""Checks for experiment E, Settle it (round 3, his pick on 8 Nov 2026: settle a
debate). Starting one from a ready debate and from your own list, a friend's
link, nobody seeing anyone's order before ranking, the group's order, the odd one
out, your twin, what split the group or what everyone agrees on, pass the phone,
changing your order, what gets sent to the group, the picture, the server's
rules, and the Results page. The sums are worked out here independently and
compared with what the page shows.

Runs its own lab server on a free port with its own data folder, so the real
counts (exp/log.jsonl, exp/debates.json) are never touched.

    python3 test/exp_make.py
"""
import json, os, shutil, socket, subprocess, sys, tempfile, time, urllib.error, urllib.request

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

def api(path, body=None):
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}{path}", data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json"} if body is not None else {})
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.load(r)
    except urllib.error.HTTPError as e: return e.code, None

SRK = ["Dilwale Dulhania Le Jayenge", "Kuch Kuch Hota Hai", "Swades", "Chak De! India", "Kal Ho Naa Ho"]

# ---- the sums, written again here from the rules, not copied from the page ----
def jsround(x): return int(x + 0.5) if x >= 0 else -int(-x + 0.5)
def ordinal(k): return f"{k}{'st' if k == 1 else 'nd' if k == 2 else 'rd' if k == 3 else 'th'}"
def ref(items, orders, me=None):
    """orders: lists of item names, top first. me: the index of the viewer's own order."""
    n = len(items)
    pos = [{name: k for k, name in enumerate(o)} for o in orders]
    avg = {i: sum(p[i] for p in pos) / len(pos) for i in items}
    firsts = {i: sum(1 for p in pos if p[i] == 0) for i in items}
    group = sorted(items, key=lambda i: (avg[i], -firsts[i], items.index(i)))
    gpos = {i: k for k, i in enumerate(group)}
    alike = lambda p, q: jsround(100 * (1 - sum(abs(p[i] - q[i]) for i in items) / (n * n // 2)))
    out = {"group": group, "odd": None, "twin": None, "all": None, "split": None}
    if len(orders) >= 3:
        sc = [alike(p, gpos) for p in pos]
        low = min(sc)
        if low < 100 and sc.count(low) == 1:
            r = sc.index(low)
            far = sorted(group, key=lambda i: (-abs(pos[r][i] - gpos[i]), gpos[i]))[0]
            out["odd"] = (r, far, pos[r][far], gpos[far])
    if me is not None:
        best = max((alike(pos[me], p), -r, r) for r, p in enumerate(pos) if r != me)
        out["twin"] = (best[2], best[0])
    # The odd one out is left aside for these two.
    rest = [p for r, p in enumerate(pos) if not out["odd"] or r != out["odd"][0]]
    if len(rest) >= 2:
        tops = [i for i in items if all(p[i] == 0 for p in rest)]
        if tops: out["all"] = (tops[0], out["odd"][0] if out["odd"] and pos[out["odd"][0]][tops[0]] != 0 else None)
        spread = {i: max(p[i] for p in rest) - min(p[i] for p in rest) for i in items}
        s = sorted(group, key=lambda i: (-spread[i], gpos[i]))[0]
        if spread[s] >= 2: out["split"] = (s, min(p[s] for p in rest), max(p[s] for p in rest))
    return out

def as_phone(c, dev, url=BASE, name=None):
    """A different phone: its own device code and nothing remembered."""
    c.goto(url, settle=0.2)
    c.eval(f"""Object.keys(localStorage).filter(k => k.startsWith('lab:')).forEach(k => localStorage.removeItem(k));
      localStorage.setItem('lab:device', {json.dumps(dev)}); {f"localStorage.setItem('lab:make:name', {json.dumps(json.dumps(name))});" if name else ""} return 1""")
    c.goto(url, settle=0.7)

def same_phone(c, dev, url):
    c.goto(url, settle=0.2)
    c.eval(f"localStorage.setItem('lab:device', {json.dumps(dev)}); return 1")
    c.goto(url, settle=0.7)

def text(c, sel):
    return c.eval(f"const e = document.querySelector({json.dumps(sel)}); return e ? e.textContent : null")

def press(c, words, wait=0.3):
    ok = c.eval(f"const b = [...document.querySelectorAll('button, summary')].find(b => b.textContent.trim() === {json.dumps(words)}); if (!b) return false; b.click(); return true")
    if not ok: raise RuntimeError("no button " + words)
    time.sleep(wait)

def items(c): return c.eval("return [...document.querySelectorAll('.item')].map(b => b.textContent.replace(/^\\d+/, ''))")

def tap_in(c, names):
    for n in names:
        c.eval(f"[...document.querySelectorAll('.item')].find(b => b.textContent.replace(/^\\d+/, '') === {json.dumps(n)}).click(); return 1")
        time.sleep(0.04)

def numbered(c): return c.eval("return [...document.querySelectorAll('.item[data-rank]')].sort((a, b) => a.dataset.rank - b.dataset.rank).map(b => b.textContent.replace(/^\\d+/, ''))")

def no_sideways(c, what):
    w = c.eval("return [document.documentElement.scrollWidth, document.documentElement.clientWidth]")
    check(w[0] <= w[1], f"{what}: nothing sticks out sideways {w}")

def type_into(c, sel, words):
    c.eval(f"const e = document.querySelector({json.dumps(sel)}); e.value = ''; e.focus(); return 1")
    c.send("Input.insertText", text=words); time.sleep(0.15)

def calls(c): return c.eval("return Object.fromEntries([...document.querySelectorAll('.call')].map(e => [e.dataset.call, [...e.children].map(k => k.textContent)]))")
def group_rows(c): return c.eval("return [...document.querySelectorAll('.gr')].map(r => [r.querySelector('.nm').textContent, (r.querySelector('.you') || {}).textContent || null])")
def catch_share(c):
    c.eval("window.__sent = []; LAB.share = (t, l) => { window.__sent.push(t + '\\n' + l); }; navigator.canShare = () => false; return 1")
def sent(c): return c.eval("return window.__sent.slice(-1)[0] || ''")

def check_result(c, items_, orders, names, me, what):
    """What the page shows against the sums worked out here."""
    r = ref(items_, orders, me)
    rows = group_rows(c)
    check([x[0] for x in rows] == r["group"], f"{what}: the group's order {[x[0] for x in rows]} == {r['group']}")
    if me is not None:
        mine = {name: k for k, name in enumerate(orders[me])}
        want = [f"You: {ordinal(mine[i] + 1)}" for i in r["group"]]
        check([x[1] for x in rows] == want, f"{what}: where you put each one {[x[1] for x in rows]}")
    got = calls(c)
    if r["odd"]:
        who, item, put, grp = r["odd"]
        label = "You" if who == me else names[who]
        want = ["Odd one out", label, f"{'You put' if who == me else 'Put'} {item} {ordinal(put + 1)}. The group says {ordinal(grp + 1)}."]
        check(got.get("odd") == want, f"{what}: odd one out {got.get('odd')} == {want}")
    else:
        check("odd" not in got, f"{what}: no odd one out when nobody stands alone ({got.get('odd')})")
    if r["twin"]:
        who, score = r["twin"]
        want = ["Your twin", names[who], f"{score}% the same order as you"] if len(orders) > 2 else [f"You and {names[who]}", f"{score}% the same order"]
        check(got.get("twin") == want, f"{what}: twin {got.get('twin')} == {want}")
    if r["all"]:
        item, but = r["all"]
        want = ["Everyone agrees", f"Everyone put {item} first"] if but is None else ["All but one agree", f"Everyone but {'you' if but == me else names[but]} put {item} first"]
        check(got.get("all") == want and "split" not in got, f"{what}: agreement {got.get('all')} == {want}")
    elif r["split"]:
        item, hi, lo = r["split"]
        want = ["Split the group", item, f"Ranked anywhere from {ordinal(hi + 1)} to {ordinal(lo + 1)}."]
        check(got.get("split") == want, f"{what}: split the group {got.get('split')} == {want}")
    return r

try:
    t0 = time.time()
    while time.time() - t0 < 6:
        try: urllib.request.urlopen(f"http://127.0.0.1:{PORT}/exp/", timeout=0.5); break
        except OSError: time.sleep(0.1)
    with Chrome(390, 844, mobile=True) as c:
        # ---- the start ----
        as_phone(c, "maker001")
        check(text(c, "h1") == "Settle a debate", "the page opens on starting a debate")
        debs = c.eval("return [...document.querySelectorAll('.deb')].map(b => b.textContent)")
        check(len(debs) == 12 and "Best SRK film" in debs, f"twelve ready debates to tap ({len(debs)})")
        check(c.eval("const w = document.querySelector('.write').getBoundingClientRect(); return w.top > 0 && w.bottom < innerHeight"), "Write your own is on the first screen")
        check(c.eval("return document.querySelectorAll('.deb')[3].getBoundingClientRect().bottom < innerHeight"), "the first four ready debates are on the first screen")
        no_sideways(c, "start")
        c.shot(os.path.join(ROOT, "test", "out", "settle-start.png"))

        # ---- starting from a ready one ----
        c.eval("document.querySelector('.deb[data-q=\"Best SRK film\"]').click(); return 1"); time.sleep(0.3)
        check(text(c, "h1") == "Best SRK film" and items(c) == SRK, "a ready debate opens straight on ranking it")
        press(c, "Done")
        check(text(c, ".err") == "Tap all 5 in your order first.", "Done before ranking says so")
        AGOSH = ["Swades", "Dilwale Dulhania Le Jayenge", "Chak De! India", "Kuch Kuch Hota Hai", "Kal Ho Naa Ho"]
        tap_in(c, ["Swades", "Chak De! India"]); tap_in(c, ["Swades"])
        check(numbered(c) == ["Chak De! India"], "tapping a number takes it back; the rest move up")
        tap_in(c, ["Chak De! India"])
        tap_in(c, AGOSH[:4])
        check(numbered(c) == AGOSH, f"the last one numbers itself {numbered(c)}")
        press(c, "Done")
        check("name" in (text(c, ".err") or ""), f"Done without a name asks for one ({text(c, '.err')!r})")
        type_into(c, "input[aria-label^='Your first name']", "Agosh")
        press(c, "Done", 0.8)
        code = c.eval("return new URLSearchParams(location.search).get('c')")
        check(bool(code) and len(code) == 5, f"the debate gets a short code ({code})")
        check(text(c, ".pill") == "1 ranked" and "Only you so far" in (text(c, ".banner") or ""), "with one person it waits for the group")
        check([r[0] for r in group_rows(c)] == AGOSH, "it shows your own order while you wait")
        no_sideways(c, "waiting")
        c.shot(os.path.join(ROOT, "test", "out", "settle-waiting.png"))

        st, d = api(f"/api/debate/{code}?dev=stranger")
        check(st == 200 and "ranks" not in d and d["count"] == 1 and d["names"] == ["Agosh"] and d["ranked"] is False,
              f"before ranking, a phone gets the names but nobody's order {sorted(d)}")
        st, d = api(f"/api/debate/{code}?dev=maker001")
        check(d["ranked"] and [SRK[i] for i in d["ranks"][0]["order"]] == AGOSH, "the starter's order is kept, item numbers top first")

        catch_share(c)
        press(c, "Send to the group")
        words = sent(c)
        check(words.startswith("Settle it: Best SRK film") and f"c={code}" in words, f"Send to the group sends the debate and its link ({words[:60]!r})")
        check(not any(x in words for x in SRK), "the debate as sent gives no order away")
        c.goto(BASE, settle=0.9)
        mine = c.eval("return [...document.querySelectorAll('.mine a')].map(a => a.textContent)")
        check(mine == ["Best SRK film1 ranked"], f"the start lists your debates, with how many ranked {mine}")

        # ---- a friend's link ----
        url = f"{BASE}?c={code}"
        as_phone(c, "priya001", url)
        check(text(c, ".banner") == "Agosh started this debate. Rank it to see the group's order.", f"a friend sees who started it ({text(c, '.banner')!r})")
        check(sorted(items(c)) == sorted(SRK), "a friend gets the same five")
        check(not c.eval("return !!document.querySelector('.gr, .call')"), "no order and no result before ranking")
        PRIYA = ["Swades", "Dilwale Dulhania Le Jayenge", "Kuch Kuch Hota Hai", "Chak De! India", "Kal Ho Naa Ho"]
        tap_in(c, PRIYA[:4]); type_into(c, "input[aria-label^='Your first name']", "Agosh")
        press(c, "Done: see the group's order", 0.6)
        check("Someone called Agosh has ranked already" in (text(c, ".err") or ""), f"a name already in the debate is refused ({text(c, '.err')!r})")
        type_into(c, "input[aria-label^='Your first name']", "Priya")
        press(c, "Done: see the group's order", 0.8)
        check(text(c, ".pill") == "2 ranked", "after ranking, the result")
        check_result(c, SRK, [AGOSH, PRIYA], ["Agosh", "Priya"], 1, "two people")
        check("odd" not in calls(c), "two people have no odd one out")
        no_sideways(c, "result")

        # ---- more of the group, through the server ----
        SANA = ["Swades", "Chak De! India", "Dilwale Dulhania Le Jayenge", "Kal Ho Naa Ho", "Kuch Kuch Hota Hai"]
        RAHUL = ["Kal Ho Naa Ho", "Kuch Kuch Hota Hai", "Chak De! India", "Dilwale Dulhania Le Jayenge", "Swades"]
        for dev, who, o in (("sana0001", "Sana", SANA), ("rahul001", "Rahul", RAHUL)):
            st, _ = api("/api/rank", {"code": code, "dev": dev, "name": who, "order": [SRK.index(x) for x in o], "table": False})
            check(st == 200, f"{who} ranks from a link")
        st, _ = api("/api/rank", {"code": code, "dev": "other001", "name": "rahul", "order": [0, 1, 2, 3, 4], "table": False})
        check(st == 409, "the same name from another phone is refused, whatever the capitals")

        # ---- the starter sees it all ----
        same_phone(c, "maker001", url)
        check(text(c, ".pill") == "4 ranked" and text(c, ".who") == "Priya, Sana, Rahul and you ranked it.", f"the result says who ranked ({text(c, '.who')!r})")
        r4 = check_result(c, SRK, [AGOSH, PRIYA, SANA, RAHUL], ["Agosh", "Priya", "Sana", "Rahul"], 0, "four people")
        check(bool(r4["odd"]) and r4["odd"][0] == 3, "the test's own sums make Rahul the odd one out (a real outlier, so the check means something)")
        check(calls(c).get("all") == ["All but one agree", "Everyone but Rahul put Swades first"] and "split" not in calls(c),
              "one person against the rest is not a split: everyone but Rahul put Swades first")
        c.shot(os.path.join(ROOT, "test", "out", "settle-result.png"))
        catch_share(c)
        press(c, "Send to the group")
        words = sent(c)
        check("4 of us have ranked." in words and "Odd one out so far: Rahul. Everyone but Rahul put Swades first." in words and f"c={code}" in words, f"the news sent to the group: how many, the odd one out, what the rest agree on ({words!r})")
        check(not any(x in words for x in SRK if x != "Swades"), "the news sent to the group gives no order away (only the top pick everyone shares)")
        before = c.eval("return window.__sent.length")
        press(c, "Share the final order", 0.1)
        t1 = time.time()   # the picture is drawn first, so the words come a moment later
        while time.time() - t1 < 4 and c.eval("return window.__sent.length") == before: time.sleep(0.05)
        words = sent(c)
        want = "\n".join(f"{k + 1} {x}" for k, x in enumerate(r4["group"]))
        check(want in words and "Odd one out: Rahul" in words, "Share the final order sends the group's order")
        st, d = api(f"/api/debate/{code}?dev=maker001")
        px = c.eval(f"""const cv = SETTLE.drawCard({json.dumps(d)}); const x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
          const seen = new Set(); for (let i = 0; i < x.length; i += 4 * 97) seen.add(x[i] + ',' + x[i + 1] + ',' + x[i + 2]); return [cv.width, cv.height, seen.size]""")
        check(px[0] == 1080 and px[1] == 1350 and px[2] > 20, f"the final order draws as a picture for phones that can share one {px}")
        press(c, "Everyone's order", 0.2)
        each = c.eval("return [...document.querySelectorAll('.each b')].map(b => b.textContent)")
        check(each == ["You: ", "Priya: ", "Sana: ", "Rahul: "], f"Everyone's order lists each person {each}")

        # ---- pass the phone ----
        press(c, "Pass the phone")
        check(text(c, "h1") == "Who's next?", "Pass the phone asks who's next")
        type_into(c, ".namebox input", "Rahul"); press(c, "Start")
        check(text(c, ".err") == "Rahul has ranked already.", "someone who ranked already isn't let in again")
        type_into(c, ".namebox input", "Zoya"); press(c, "Start")
        check(text(c, ".pill") == "Zoya's turn" and not c.eval("return !!document.querySelector('.gr, .call')"), "a turn says whose it is and shows no result")
        ZOYA = ["Swades", "Dilwale Dulhania Le Jayenge", "Chak De! India", "Kal Ho Naa Ho", "Kuch Kuch Hota Hai"]
        tap_in(c, ZOYA[:4]); press(c, "Done", 0.7)
        check(text(c, "h1") == "Thanks, Zoya" and not c.eval("return !!document.querySelector('.gr, .call')"), "after a turn: thanks, and still no result")
        press(c, "Next person")
        type_into(c, ".namebox input", "zoya"); press(c, "Start")
        check(text(c, ".err") == "zoya has ranked already.", "the same name twice at the table is refused")
        press(c, "Everyone's done: show the result", 0.7)
        check(text(c, ".pill") == "5 ranked", "the table's turns join the result")
        check_result(c, SRK, [AGOSH, PRIYA, SANA, RAHUL, ZOYA], ["Agosh", "Priya", "Sana", "Rahul", "Zoya"], 0, "five people")
        st, d = api(f"/api/debate/{code}?dev=maker001")
        check([r["table"] for r in d["ranks"]] == [False, False, False, False, True], "the server marks the turn taken at the table")

        # ---- changing your order ----
        same_phone(c, "priya001", url)
        press(c, "Change my order")
        PRIYA2 = ["Kal Ho Naa Ho", "Swades", "Dilwale Dulhania Le Jayenge", "Kuch Kuch Hota Hai", "Chak De! India"]
        tap_in(c, PRIYA2[:4]); press(c, "Save my order", 0.8)
        st, d = api(f"/api/debate/{code}?dev=priya001")
        check(d["count"] == 5 and [SRK[i] for i in d["ranks"][1]["order"]] == PRIYA2, "changing your order replaces it; nobody counts twice")
        check_result(c, SRK, [AGOSH, PRIYA2, SANA, RAHUL, ZOYA], ["Agosh", "Priya", "Sana", "Rahul", "Zoya"], 1, "after Priya changed her order")

        # ---- writing your own ----
        as_phone(c, "writer01", BASE, name="Kabir")
        press(c, "+Write your own")
        check(text(c, "h1") == "Your own debate", "Write your own opens")
        press(c, "Next: your order")
        check("Write the debate first" in (text(c, ".err") or ""), "Next with nothing asks for the debate")
        c.eval("[...document.querySelectorAll('.chip')].find(b => b.textContent === 'Where shall we eat tonight?').click(); return 1"); time.sleep(0.1)
        check(c.eval("return document.querySelector('input[aria-label=\"The debate\"]').value") == "Where shall we eat tonight?", "an idea fills the debate")
        type_into(c, "input[aria-label='Type one thing to rank']", "Dosa Corner, Biryani House,")
        press(c, "Next: your order")
        check(text(c, ".err") == "Add 1 more to rank.", f"two things are one short ({text(c, '.err')!r})")
        type_into(c, "input[aria-label='Type one thing to rank']", "dosa corner"); press(c, "Add")
        check("already there" in (text(c, ".err") or ""), "the same thing twice is refused")
        type_into(c, "input[aria-label='Type one thing to rank']", "Chaat Point, Pizza Place, Momo Hut, Thali Ghar, Cafe Blue")
        n = c.eval("return document.querySelectorAll('.chip.dark').length")
        check(n == 6 and "Cafe Blue" in (text(c, ".err") or ""), f"six is the most, and what was left out is named ({n}, {text(c, '.err')!r})")
        c.eval("[...document.querySelectorAll('.chip.dark')].find(b => b.firstChild.textContent === 'Thali Ghar').click(); return 1"); time.sleep(0.1)
        OWN = ["Dosa Corner", "Biryani House", "Chaat Point", "Pizza Place", "Momo Hut"]
        check(c.eval("return [...document.querySelectorAll('.chip.dark')].map(b => b.firstChild.textContent)") == OWN, "tapping one takes it off")
        c.goto(BASE, settle=0.6); press(c, "+Write your own")
        check(c.eval("return document.querySelectorAll('.chip.dark').length") == 5, "a half-written debate is still there after a reload")
        press(c, "Next: your order")
        check(text(c, "h1") == "Where shall we eat tonight?" and items(c) == OWN, "Next shows your list to rank")
        check(c.eval("return document.querySelector('input[aria-label^=\"Your first name\"]').value") == "Kabir", "the phone remembers your name")
        KABIR = ["Momo Hut", "Dosa Corner", "Chaat Point", "Biryani House", "Pizza Place"]
        tap_in(c, KABIR[:4]); press(c, "Done", 0.8)
        code2 = c.eval("return new URLSearchParams(location.search).get('c')")
        st, d = api(f"/api/debate/{code2}?dev=writer01")
        check(d["q"] == "Where shall we eat tonight?" and d["items"] == OWN and d["n"] == "Kabir", "your own debate is kept as written")
        no_sideways(c, "own")

        # ---- everyone agrees on the top one ----
        orders, names = [KABIR], ["Kabir"]
        for dev, who, o in (("agree001", "Asha", [4, 0, 2, 1, 3]), ("agree002", "Dev", [4, 2, 0, 3, 1])):
            api("/api/rank", {"code": code2, "dev": dev, "name": who, "order": o, "table": False})
            orders.append([OWN[i] for i in o]); names.append(who)
        same_phone(c, "writer01", f"{BASE}?c={code2}")
        r = check_result(c, OWN, orders, names, 0, "three people")
        check(r["all"] == ("Momo Hut", None) and calls(c).get("all") == ["Everyone agrees", "Everyone put Momo Hut first"], "everyone putting one thing first is a headline")
        catch_share(c); press(c, "Send to the group")
        check("Everyone put Momo Hut first." in sent(c), f"the news says what everyone agrees on ({sent(c)!r})")
        api("/api/rank", {"code": code2, "dev": "agree003", "name": "Mo", "order": [2, 3, 1, 0, 4], "table": False})
        orders.append([OWN[i] for i in [2, 3, 1, 0, 4]]); names.append("Mo")
        same_phone(c, "writer01", f"{BASE}?c={code2}")
        r = check_result(c, OWN, orders, names, 0, "four people, one against the rest")
        check(r["odd"] and r["odd"][0] == 3 and calls(c).get("all") == ["All but one agree", "Everyone but Mo put Momo Hut first"],
              "when only the odd one out disagrees on the top one, the card says everyone but them")
        catch_share(c); press(c, "Send to the group")
        check("Odd one out so far: Mo. Everyone but Mo put Momo Hut first." in sent(c), f"and so does the news ({sent(c)!r})")

        # ---- the server's rules ----
        bad = [({"q": "x", "items": ["a", "b"], "dev": "d", "name": "n", "order": [0, 1]}, "two items"),
               ({"q": "x", "items": list("abcdefg"), "dev": "d", "name": "n", "order": list(range(7))}, "seven items"),
               ({"q": "x", "items": ["a", "A", "b"], "dev": "d", "name": "n", "order": [0, 1, 2]}, "the same item twice"),
               ({"q": "x", "items": ["a", "b", "c"], "dev": "d", "name": "n", "order": [0, 0, 1]}, "an order that isn't one of each"),
               ({"q": "x", "items": ["a", "b", "c"], "dev": "d", "name": "", "order": [0, 1, 2]}, "no name"),
               ({"q": "", "items": ["a", "b", "c"], "dev": "d", "name": "n", "order": [0, 1, 2]}, "no question")]
        for body, what in bad:
            check(api("/api/debate", body)[0] == 400, f"the server refuses a debate with {what}")
        check(api("/api/rank", {"code": code, "dev": "x9", "name": "X", "order": [0, 1, 2], "table": False})[0] == 400, "the server refuses an order of the wrong length")
        check(api("/api/rank", {"code": "zzzzz", "dev": "x9", "name": "X", "order": [0, 1, 2, 3, 4], "table": False})[0] == 404, "a debate that doesn't exist is 404")
        as_phone(c, "lost0001", f"{BASE}?c=zzzzz")
        check(text(c, "h1") == "This debate isn't here", "a link to a debate that doesn't exist says so")

        # ---- the Results page and the log ----
        st, s = api("/api/debate-summary")
        check(s == {"debates": 2, "makers": 2, "two": 2, "three": 2, "people": 5, "byLink": 6, "atTable": 1, "own": 1}, f"the Results counts add up {s}")
        c.goto(f"http://127.0.0.1:{PORT}/exp/results.html", settle=0.8)
        card = text(c, "#made") or ""
        check("E Settle it" in card and "Debates started2 by 2 phones, 1 written by them" in card and "Ranked by 3 or more2 of 2" in card, f"the Results page shows the debates ({card[:90]!r})")
        log = [json.loads(l) for l in open(os.path.join(DATA, "log.jsonl"))]
        mk = [e for e in log if e["v"] == "make"]
        check({e.get("what") for e in mk if e["t"] == "send"} == {"debate", "result", "final"}, "the log counts the debate sent, the news and the final order separately")
        check(any(e["t"] == "end" and e.get("made") for e in mk) and any(e["t"] == "end" and e.get("link") for e in mk) and any(e["t"] == "end" and e.get("table") for e in mk),
              "the log counts debates started, ranked from a link and at the table")
        raw = open(os.path.join(DATA, "log.jsonl")).read()
        check(not any(n in raw for n in ("Agosh", "Priya", "Rahul", "Swades", "eat tonight")), "no names, questions or items in the log")

    for w, hgt in ((320, 640), (360, 740)):
        with Chrome(w, hgt, mobile=True) as c:
            as_phone(c, f"small{w}")
            no_sideways(c, f"{w} start")
            same_phone(c, "maker001", f"{BASE}?c={code}")
            no_sideways(c, f"{w} result")
            if w == 320: c.shot(os.path.join(ROOT, "test", "out", "settle-result-320.png"))
    with Chrome(1280, 800) as c:
        same_phone(c, "maker001", f"{BASE}?c={code}")
        check(c.eval("return document.querySelector('.app').getBoundingClientRect().width") <= 480, "on a computer it stays a phone-width column")
finally:
    server.kill()
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{passed} checks passed, {len(failed)} failed")
for f in failed: print("  - " + f)
sys.exit(1 if failed else 0)
