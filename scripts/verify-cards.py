#!/usr/bin/env python3
"""Checks cards against their real source pages, not against anyone's word.

Downloads each card's `source` page (kept in .cache/pages, one request a second),
and asks two plain questions:

  - is the card's number on the page? (allowing for commas, "million", g/kg/t,
    km/miles, a radius for a diameter, and 1.5% rounding)
  - are the claims in its fact on the page? every number in the fact must be there,
    and most of its words.

A miss is not proof of an error, and a hit is not proof of truth (a year can be on
a page for another reason). It finds what a person should look at.

  python3 scripts/verify-cards.py                 every deck in decks/index.json
  python3 scripts/verify-cards.py rivers space    these decks
Writes .cache/verify.json and prints a summary per deck.
"""
import hashlib, html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(REPO, ".cache", "pages")
os.makedirs(CACHE, exist_ok=True)
UA = "RankUpResearch/0.1 (card game fact check)"
STOP = set("""about above after again also among being been before below between both could does doing down during each even from have having here into just like made make many more most much only other over same should some such than that their them then there these they this those through under until very were what when where which while will with would your first world
known called often still used using uses become became""".split())
last = 0.0

def fetch(url, retry=False):
    global last
    key = hashlib.sha1(url.encode()).hexdigest()
    path = os.path.join(CACHE, key + ".txt")
    if os.path.exists(path):
        t = open(path, encoding="utf-8").read()
        return None if t == "\0" else t
    wait = 1.2 - (time.time() - last)
    if wait > 0: time.sleep(wait)
    last = time.time()
    try:
        safe = urllib.parse.quote(url, safe=":/?=&%#+,;@()'!*~-._")
        req = urllib.request.Request(safe, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read(6_000_000).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        # Too many requests: wait as asked and try once more. Never remember this as a dead page.
        if e.code == 429 and not retry:
            time.sleep(min(int(e.headers.get("Retry-After") or 30), 120))
            return fetch(url, True)
        print("   can't read", url[:90], "HTTP", e.code, flush=True)
        if e.code in (404, 410, 403): open(path, "w", encoding="utf-8").write("\0")
        return None
    except Exception as e:
        print("   can't read", url[:90], type(e).__name__, flush=True)
        return None
    raw = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", raw)
    raw = re.sub(r"(?s)<sup[^>]*>.*?</sup>", " ", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    text = re.sub(r"\s+", " ", text)
    open(path, "w", encoding="utf-8").write(text)
    return text

NUM = re.compile(r"(?<![\w.])-?\d{1,3}(?:[,    ]\d{3})+(?:\.\d+)?|(?<![\w.])-?\d+(?:\.\d+)?")
MULT = {"thousand": 1e3, "million": 1e6, "billion": 1e9, "trillion": 1e12, "mn": 1e6, "bn": 1e9, "m": 1e6, "k": 1e3, "b": 1e9}

def numbers(text):
    out = set()
    for m in NUM.finditer(text.replace("−", "-").replace("–", " ")):
        s = re.sub(r"[,    ]", "", m.group())
        try: v = float(s)
        except ValueError: continue
        out.add(v)
        tail = text[m.end():m.end() + 12].strip().lower()
        for word, k in MULT.items():
            if tail.startswith(word) and (len(word) > 2 or not tail[len(word):len(word) + 1].isalpha()):
                out.add(v * k)
    return out

def units(deck):
    f = deck.get("format") or {}
    if f.get("kind") == "mass": return [1, 0.001, 1000, 1e-6, 0.4536, 907.18]
    if f.get("kind") == "distance": return [1, 2, 1.609, 0.001, 1.496e8, 9.461e12]
    if f.get("kind") == "duration": return [1, 60, 3600, 86400, 1 / 60, 604800, 31557600]
    if deck["id"] in ("pregnancy",): return [1, 7, 30.4]
    if deck["id"] in ("melting", "temperature"): return [1]
    return [1, 0.001, 1000, 2.59, 0.3048, 1.609]

def number_on_page(deck, card, text, nums):
    v = card["value"]
    if (deck.get("format") or {}).get("kind") == "year":
        if v < 0: return bool(re.search(r"\b%d\s*(BC|BCE|B\.C)" % -v, text))
        return bool(re.search(r"(?<![\d.,])%d(?!\d)(?!,\d)" % v, text))
    if v == 0: return True
    for u in units(deck):
        for n in nums:
            if n and abs(n * u - v) <= abs(v) * 0.015: return True
    return False

def fact_support(fact, text, nums):
    low = text.lower()
    words = [w for w in re.findall(r"[a-zA-Z][a-zA-Z'-]{3,}", fact.lower()) if w not in STOP]
    hit = [w for w in words if w in low or w.rstrip("s") in low]
    share = len(hit) / len(words) if words else 1.0
    missing = []
    for m in NUM.finditer(fact):
        s = re.sub(r"[, ]", "", m.group())
        try: v = float(s)
        except ValueError: continue
        if not any(abs(n - v) <= abs(v) * 0.015 for n in nums): missing.append(m.group())
    return share, missing

def main():
    index = json.load(open(os.path.join(REPO, "decks", "index.json")))["decks"]
    known = {d["id"]: d["file"] for d in index}
    wanted = sys.argv[1:] or list(known)
    report, path = {}, os.path.join(REPO, ".cache", "verify.json")
    if os.path.exists(path): report = json.load(open(path))
    print(f"{'deck':14}{'cards':>6}{'number on page':>16}{'not found':>11}{'unreadable':>12}{'facts':>7}{'facts to read':>15}")
    for id_ in wanted:
        deck = json.load(open(os.path.join(REPO, "decks", known.get(id_, id_ + ".json"))))
        rows = []
        for c in deck["cards"]:
            sources = [c["source"]] + ([c["factSource"]] if c.get("factSource") else [])
            text = fetch(c["source"])
            row = {"id": c["id"], "label": c["label"], "value": c["value"], "source": c["source"], "fact": c.get("fact")}
            if text is None:
                row["state"] = "unreadable"
            else:
                nums = numbers(text)
                row["state"] = "found" if number_on_page(deck, c, text, nums) else "missing"
                if c.get("fact"):
                    ftext = text
                    if c.get("factSource"):
                        extra = fetch(c["factSource"])
                        if extra: ftext = text + " " + extra
                    share, miss = fact_support(c["fact"], ftext, numbers(ftext))
                    row["factWords"] = round(share, 2)
                    row["factNumbersMissing"] = miss
                    row["factFlag"] = share < 0.7 or bool(miss)
            rows.append(row)
        report[id_] = rows
        json.dump(report, open(path, "w"), indent=0)
        n = len(rows)
        f = sum(r["state"] == "found" for r in rows); m = sum(r["state"] == "missing" for r in rows); u = sum(r["state"] == "unreadable" for r in rows)
        facts = sum(1 for r in rows if r.get("fact")); flagged = sum(1 for r in rows if r.get("factFlag"))
        print(f"{id_:14}{n:>6}{f:>16}{m:>11}{u:>12}{facts:>7}{flagged:>15}", flush=True)
    print("details in .cache/verify.json")

if __name__ == "__main__":
    main()
