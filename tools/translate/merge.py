# A translation batch: merge a language's checked done chunks into i18n/<lang>.json, only after check.py says ok and a
# second reader has read them.     python3 tools/translate/merge.py r27 de [fr ...]
# Two optional files in i18n/todo/<round>/: say.done.json ({lang: {category: sentences}}, for sentences whose English
# changed outside the to-do: Round 26's F1 podiums) and patches.json ({lang: [[category, card, slot, text]]}, lines
# corrected after the translators: an English fact fixed, a second reader's doubt settled).
import json, os, sys, glob, subprocess
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
here = os.path.dirname(os.path.abspath(__file__))
R = sys.argv[1]
for lang in sys.argv[2:]:
    chk = subprocess.run([sys.executable, os.path.join(here, "check.py"), R, lang], capture_output=True, text=True).stdout.strip().splitlines()
    if not chk or chk[-1] != "ok": print(lang, "NOT merged: check.py says", chk[-3:]); continue
    p = f"{REPO}/i18n/{lang}.json"; d = json.load(open(p))
    n = {"ui": 0, "say": 0, "head": 0, "cards": 0, "facts": 0}
    for f in sorted(glob.glob(f"{REPO}/i18n/todo/{R}/{lang}.[0-9]*.done.json")):
        done = json.load(open(f))
        for k, v in (done.get("ui") or {}).items(): d["ui"][k] = v; n["ui"] += 1
        # As scripts/i18n-todo.mjs merges: English names the other tile bare ("{l}"), other languages use "{x}"
        for did, s in (done.get("say") or {}).items():
            s = {k: (v.replace("{l}", "{x}") if k == "than" else v) for k, v in s.items()}
            d.setdefault("say", {})[did] = dict(d.get("say", {}).get(did) or {}, **s); n["say"] += 1
        for did, x in (done.get("decks") or {}).items():
            have = d["decks"].setdefault(did, {"cards": {}})
            for k in ("name", "top", "bottom", "property", "range", "scope"):
                if (x.get(k) or "").strip(): have[k] = x[k]; n["head"] += 1
            have.setdefault("cards", {})
            for cid, v in (x.get("cards") or {}).items():
                label, detail, fact = (v + ["", "", ""])[:3]
                have["cards"][cid] = [label, detail] + ([fact] if fact else []); n["cards"] += 1
    ff = f"{REPO}/i18n/todo/{R}/{lang}.facts.done.json"
    if os.path.exists(ff):
        todo = json.load(open(f"{REPO}/i18n/todo/{R}/{lang}.facts.json"))["facts"]
        for cid, fact in json.load(open(ff)).get("facts", {}).items():
            did = todo[cid]["category"]; card = d["decks"][did]["cards"][cid]
            d["decks"][did]["cards"][cid] = (card + [""])[:2] + [fact]; n["facts"] += 1
    sf = f"{REPO}/i18n/todo/{R}/say.done.json"
    for did, s in ((json.load(open(sf)).get(lang) or {}).items() if os.path.exists(sf) else []): d.setdefault("say", {})[did] = s; n["say"] += 1
    # Lines corrected after the translators (an English fact fixed, a second reader's doubt settled): [deck, card, slot, text]
    pf = f"{REPO}/i18n/todo/{R}/patches.json"
    for did, cid, i, text in (json.load(open(pf)).get(lang, []) if os.path.exists(pf) else []):
        card = d["decks"][did]["cards"][cid]; card += [""] * (i + 1 - len(card)); card[i] = text; n["patched"] = n.get("patched", 0) + 1
    open(p, "w").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print(lang, "merged", n)
