#!/usr/bin/env python3
"""Puts written facts into decks, but only if each rests on a sentence really on the page.

Reads .cache/facts/<deck>.json: [{"id", "fact", "quote"}]. A fact is accepted when
its quote is word for word on the card's article, every number in the fact is in the quote,
and it follows the deck rules. Anything else is listed and left out. With --drop, a card on
the worksheet that ends up with no accepted fact loses the old one: a line that can't be
shown to be true is worse than no line.

  python3 scripts/apply-facts.py price speed
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
V = import_module("verify-cards")
REPO = V.REPO
FACTS = os.path.join(REPO, ".cache", "facts")

def norm(t): return re.sub(r"\s+", " ", t.replace(" ", " ").replace("’", "'").replace("“", '"').replace("”", '"')).strip().lower()

def main():
    total = bad = dropped = 0
    drop = "--drop" in sys.argv
    for id_ in [a for a in sys.argv[1:] if not a.startswith("--")]:
        path = os.path.join(FACTS, id_ + ".json")
        if not os.path.exists(path): print(id_, "no facts file"); continue
        deck_path = os.path.join(REPO, "decks", id_ + ".json")
        deck = json.load(open(deck_path))
        sheet = {r["id"]: r for r in json.load(open(os.path.join(REPO, ".cache", "sheets", id_ + ".json")))["cards"]}
        by = {c["id"]: c for c in deck["cards"]}
        ok = 0; problems = []; accepted = set()
        for f in json.load(open(path)):
            c, s = by.get(f.get("id")), sheet.get(f.get("id"))
            fact, quote = (f.get("fact") or "").strip(), f.get("quote") or ""
            if not c or not s: problems.append((f.get("id"), "unknown card")); continue
            text = V.fetch(s["article"]) or ""
            why = None
            if not fact or len(fact) > 110: why = "length"
            elif len(quote) < 15 or norm(quote) not in norm(text): why = "quote isn't on the page"
            elif re.search(r"\s[—–]\s", fact): why = "dash"
            elif fact.rstrip(".").lower() == (c.get("detail") or "").rstrip(".").lower(): why = "repeats the detail"
            else:
                qnums = V.numbers(quote)
                for m in V.NUM.finditer(fact):
                    n = float(re.sub(r"[, ]", "", m.group()))
                    if not any(abs(q - n) <= abs(n) * 0.015 for q in qnums): why = "number " + m.group() + " isn't in the quote"; break
            if why: problems.append((c["id"] + " " + c["label"], why)); continue
            c["fact"] = fact
            if s["article"] != c["source"]: c["factSource"] = s["article"]
            else: c.pop("factSource", None)
            ok += 1
            accepted.add(c["id"])
        if drop:
            for cid in sheet:
                if cid not in accepted and by[cid].get("fact"):
                    by[cid].pop("fact", None); by[cid].pop("factSource", None); dropped += 1
        with open(deck_path, "w") as out:
            json.dump(deck, out, indent=1, ensure_ascii=False); out.write("\n")
        total += ok; bad += len(problems)
        print(f"{id_}: {ok} facts in, {len(problems)} left out", flush=True)
        for p in problems[:40]: print("   -", p[0], ":", p[1])
    print(f"total {total} in, {bad} left out, {dropped} old facts removed")

if __name__ == "__main__":
    main()
