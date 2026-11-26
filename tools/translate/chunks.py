# A translation batch (Round 26 on): split each language's to-do (i18n/todo/<lang>.json, made by scripts/i18n-todo.mjs)
# into chunks a translator can finish one by one: i18n/todo/<round>/<lang>.<n>.json (whole cards, at most ~300 a chunk, a
# category never split) and i18n/todo/<round>/<lang>.facts.json (cards already translated that gained a fact: only the
# fact to translate). A card whose English changed this round goes in whole: list those ids in i18n/todo/<round>/redo.json
# as {"cards": [...]}.        python3 tools/translate/chunks.py r27
# Then: tools/translate/check.py <round> <lang> (translator and second reader), tools/translate/merge.py <round> <lang>.
import json, os, sys
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(REPO)
R = sys.argv[1]
RF = "i18n/todo/%s/redo.json" % R
redo = set(json.load(open(RF))["cards"]) if os.path.exists(RF) else set()
os.makedirs("i18n/todo/" + R, exist_ok=True)
MAX = 300
langs = sorted(f[:2] for f in os.listdir("i18n/todo") if len(f) == 7 and f.endswith(".json"))
summary = {}
for lang in langs:
    t = json.load(open("i18n/todo/%s.json" % lang)); have = json.load(open("i18n/%s.json" % lang))["decks"]
    chunks, cur, n = [], {"decks": {}}, 0
    facts = {}
    for did, x in t["decks"].items():
        head = {k: v for k, v in x.items() if k != "cards"}
        full = {}
        for cid, c in x.get("cards", {}).items():
            h = (have.get(did) or {}).get("cards", {}).get(cid)
            if cid not in redo and h and h[0] and not (len(h) > 2 and h[2]) and c.get("fact"):
                facts[cid] = {"category": did, "label_en": c["label"], "label_yours": h[0], "fact_en": c["fact"]}
            else:
                full[cid] = {"label": c["label"], "detail": c.get("detail", ""), "fact": c.get("fact", "")}
        if not full and not head: continue
        if n and n + len(full) > MAX: chunks.append(cur); cur, n = {"decks": {}}, 0
        cur["decks"][did] = dict(head, cards=full); n += len(full)
    if cur["decks"]: chunks.append(cur)
    if t.get("ui") or t.get("say"):
        if not chunks: chunks.append({"decks": {}})
        chunks[0]["ui"] = t.get("ui", {}); chunks[0]["say"] = t.get("say", {})
    for i, ch in enumerate(chunks, 1):
        ch = dict({"lang": lang, "pluralForms": t.get("pluralForms")}, **ch)
        json.dump(ch, open("i18n/todo/%s/%s.%d.json" % (R, lang, i), "w"), ensure_ascii=False, indent=1)
    if facts: json.dump({"lang": lang, "facts": facts}, open("i18n/todo/%s/%s.facts.json" % (R, lang), "w"), ensure_ascii=False, indent=1)
    summary[lang] = ([sum(len(d["cards"]) for d in ch["decks"].values()) for ch in chunks], len(facts))
for l, (c, f) in summary.items(): print(l, "chunks", c, "facts", f)
