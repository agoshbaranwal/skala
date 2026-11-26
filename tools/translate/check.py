# A translation batch: check a language's done chunks against its to-do chunks (i18n/todo/<round>/<lang>.<n>[.done].json,
# .facts). Translators and second readers run it until it prints "ok".     python3 tools/translate/check.py r27 de
import json, os, re, sys, glob
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R, lang = sys.argv[1], sys.argv[2]
holes = lambda s: sorted(re.findall(r"\{\w+\}", s or ""))
problems = []
warnings = []
def fact_ok(where, en, got):
    if en and not (got or "").strip(): problems.append(where + ": fact missing")
    elif not en and got: problems.append(where + ": a fact where the English has none")
    elif got and len(got) > 80: problems.append(where + ": fact longer than 80 characters (%d)" % len(got))
    elif got and got.rstrip().endswith((".", "。")) and not got.rstrip().endswith(("...", "…")): problems.append(where + ": fact ends with a full stop")
    # Years and small numbers must survive as they are (big ones may be written the language's way: 1万, 1.000)
    if got:
        for y in re.findall(r"\b\d{1,4}\b", (en or "").replace(",", "")):
            if y not in re.sub(r"[.,\s\u00a0\u202f]", "", got) and y not in got: warnings.append(where + ": %s not in %s" % (y, got)); break
for todo_f in sorted(glob.glob(f"{REPO}/i18n/todo/{R}/{lang}.[0-9]*.json")):
    if todo_f.endswith(".done.json"): continue
    done_f = todo_f[:-5] + ".done.json"
    if not os.path.exists(done_f): problems.append("missing " + os.path.basename(done_f)); continue
    todo, done = json.load(open(todo_f)), json.load(open(done_f))
    forms = todo.get("pluralForms") or ["one", "other"]
    for k, v in (todo.get("ui") or {}).items():
        got = (done.get("ui") or {}).get(k)
        if v.get("kind") in ("plural", "plural-word"):
            if not isinstance(got, dict) or any(not (got.get(f) or "").strip() for f in forms): problems.append("ui plural forms missing: " + k)
            continue
        if not isinstance(got, str) or not got.strip(): problems.append("ui missing: " + k)
        elif holes(got) != holes(v["en"]): problems.append("ui placeholders: %s -> %s" % (k, got))
    for did, s in (todo.get("say") or {}).items():
        got = (done.get("say") or {}).get(did) or {}
        for k, en in s.items():
            if not (got.get(k) or "").strip(): problems.append("say %s.%s missing" % (did, k))
            elif holes(got[k]) != holes(en): problems.append("say %s.%s placeholders: %s" % (did, k, got[k]))
    for did, dk in todo.get("decks", {}).items():
        dd = (done.get("decks") or {}).get(did)
        if not dd: problems.append("category missing: " + did); continue
        for f in ("name", "top", "bottom", "property", "range", "scope"):
            if f in dk and not (dd.get(f) or "").strip(): problems.append("%s.%s missing" % (did, f))
        for cid, c in dk.get("cards", {}).items():
            x = (dd.get("cards") or {}).get(cid)
            if not isinstance(x, list) or len(x) < 2 or not (x[0] or "").strip(): problems.append(cid + ": missing or wrong shape"); continue
            if bool(c.get("detail")) != bool((x[1] or "").strip()): problems.append(cid + ": detail")
            fact_ok(cid, c.get("fact"), x[2] if len(x) > 2 else "")
            for v in x:
                if isinstance(v, str) and (v != v.strip() or "\n" in v or "\t" in v): problems.append(cid + ": spacing")
facts_f = f"{REPO}/i18n/todo/{R}/{lang}.facts.json"
if os.path.exists(facts_f):
    done_f = facts_f[:-5] + ".done.json"
    if not os.path.exists(done_f): problems.append("missing " + os.path.basename(done_f))
    else:
        todo, done = json.load(open(facts_f)), json.load(open(done_f)).get("facts", {})
        for cid, c in todo["facts"].items(): fact_ok(cid, c["fact_en"], done.get(cid))
if warnings: print("check these numbers (a warning, not a failure):\n  " + "\n  ".join(warnings[:40]))
print("ok" if not problems else "\n".join(problems[:200]) + ("\n... %d problems" % len(problems) if len(problems) > 200 else ""))
