#!/usr/bin/env python3
"""Makes a worksheet for writing facts from real page text, not from memory.

For each chosen card it finds the card's own Wikipedia article, keeps the opening of
that article, and writes .cache/sheets/<deck>.json. A writer works only from that text
and returns, for each fact, the sentence it rests on. apply-facts.py then checks the
sentence really is on the page before a fact goes into a deck.

  python3 scripts/fact-sheet.py --known 1 price speed     well-known cards with no fact yet
  python3 scripts/fact-sheet.py --flagged songs           cards whose fact verify-cards.py flagged
  python3 scripts/fact-sheet.py --all pregnancy           every card in the deck
"""
import json, os, re, sys, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
V = import_module("verify-cards")
REPO, UA = V.REPO, V.UA
SHEETS = os.path.join(REPO, ".cache", "sheets")
os.makedirs(SHEETS, exist_ok=True)
SEARCH = {}

def article_for(card):
    src = card["source"]
    m = re.match(r"https://en\.wikipedia\.org/wiki/([^#?]+)", src)
    if m and not re.match(r"(List_of|Lists_of|Timeline_of|Comparison_of|Outline_of)", m.group(1)) and "/" not in m.group(1):
        return src
    if card.get("factSource", "").startswith("https://en.wikipedia.org/wiki/"): return card["factSource"]
    label = re.sub(r"\s*\(.*?\)\s*", " ", card["label"]).strip()
    if label in SEARCH: return SEARCH[label]
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"action": "opensearch", "search": label, "limit": 1, "namespace": 0, "format": "json"})
    links = None
    for attempt in range(3):
        try:
            V.time.sleep(1.2)
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20) as r:
                links = json.load(r)[3]
            break
        except Exception as e:
            print("   search waits:", label[:30], getattr(e, "code", type(e).__name__), flush=True)
            V.time.sleep(30)
    if links is None: return None
    SEARCH[label] = links[0] if links else None
    return SEARCH[label]

PROSE = re.compile(r"(?:^|[.\]\)\s])((?:The |A |An )?[A-Z0-9\"'][^.{}|=<>\[\]\"]{1,90}?\s(?:is|are|was|were)\s[^{}|=<>]{25,}?\.\s)")
NOISE = re.compile(r"[{}|=<>]|\bwt\b|Retrieved|cite ")

def lead_of(text):
    """The article's opening prose. The saved page has leftovers of its info box and
    menus before that, so start at the first plain sentence that says what the thing is."""
    i = text.find("From Wikipedia, the free encyclopedia")
    body = text[i + 37:] if i >= 0 else text
    m = PROSE.search(body)
    start = m.start(1) if m else 0
    # Keep whole sentences, skipping any fragment that is still markup.
    out, size = [], 0
    for sent in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'])", body[start:start + 7000]):
        if NOISE.search(sent) or len(sent) < 20: continue
        out.append(sent)
        size += len(sent)
        if size > 2000: break
    return " ".join(out)[:2400]

def main():
    args = sys.argv[1:]
    known = int(args[args.index("--known") + 1]) if "--known" in args else None
    flagged = "--flagged" in args
    everything = "--all" in args
    names = [a for i, a in enumerate(args) if not a.startswith("--") and not (i and args[i - 1] == "--known")]
    report = json.load(open(os.path.join(REPO, ".cache", "verify.json"))) if flagged else {}
    for id_ in names:
        deck = json.load(open(os.path.join(REPO, "decks", id_ + ".json")))
        flags = {r["id"] for r in report.get(id_, []) if r.get("factFlag")} if flagged else None
        rows = []
        for c in deck["cards"]:
            if flagged and c["id"] not in flags: continue
            if not (flagged or everything) and known is None: continue
            if known is not None and (c.get("fact") or c.get("known") != known): continue
            url = article_for(c)
            text = V.fetch(url) if url else None
            if not text: continue
            rows.append({"id": c["id"], "label": c["label"], "detail": c.get("detail"), "number": V_format(deck, c), "article": url, "text": lead_of(text)})
        json.dump({"deck": id_, "name": deck["name"], "cards": rows}, open(os.path.join(SHEETS, id_ + ".json"), "w"), indent=0, ensure_ascii=False)
        print(f"{id_}: {len(rows)} cards, {sum(len(r['text']) for r in rows) // 1000} KB of text", flush=True)

def V_format(deck, c):
    return c["value"]

if __name__ == "__main__":
    main()
