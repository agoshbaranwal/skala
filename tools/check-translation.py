"""Checks a translator's done files against the todo files: shape, placeholders, facts <= 80 chars, no full stop.
python3 check_done.py <lang>"""
import json, re, sys, os
REPO = "/Users/agosh/Game/rankup-viral"
lang = sys.argv[1]
holes = lambda s: sorted(re.findall(r"\{\w+\}", s or ""))
problems = []
for part in ("", ".b"):
    todo_f, done_f = f"{REPO}/i18n/todo/{lang}{part}.json", f"{REPO}/i18n/todo/{lang}{part}.done.json"
    if not os.path.exists(todo_f): continue  # no part B this round
    if not os.path.exists(done_f): problems.append(f"missing {done_f}"); continue
    todo, done = json.load(open(todo_f)), json.load(open(done_f))
    forms = todo.get("pluralForms") or ["one", "other"]
    for k, v in todo.get("ui", {}).items():
        got = (done.get("ui") or {}).get(k)
        if v.get("kind") in ("plural", "plural-word"):
            # A count's words (Round 21): one string per form of the language, each with {n} (plural) or without (plural-word).
            if not isinstance(got, dict) or any(not (got.get(f) or "").strip() for f in forms): problems.append(f"ui plural forms {forms} missing: {k}")
            elif v["kind"] == "plural" and any("{n}" not in got[f] for f in forms): problems.append(f"ui plural needs {{n}} in every form: {k}")
            elif set(got) - set(forms): problems.append(f"ui plural has extra forms: {k}")
            continue
        if not isinstance(got, str) or not got.strip(): problems.append(f"ui missing: {k}")
        elif holes(got) != holes(v["en"]): problems.append(f"ui placeholders: {k} -> {got}")
    for did, dk in todo.get("decks", {}).items():
        dd = (done.get("decks") or {}).get(did)
        if not dd: problems.append(f"deck missing: {did}"); continue
        for f in ("name", "top", "bottom", "property", "range"):
            if f in dk and not (dd.get(f) or "").strip(): problems.append(f"{did}.{f} missing")
        # A category line whose English changed (Round 19): "changed" lists them, each needs a new line.
        for f in dk.get("changed", {}):
            if not (dd.get(f) or "").strip(): problems.append(f"{did}.{f} missing (changed)")
            elif f == "scope" and (dd[f].rstrip().endswith((".", "。"))): problems.append(f"{did}.scope ends with a full stop")
        for cid, c in dk.get("cards", {}).items():
            v = (dd.get("cards") or {}).get(cid)
            if not isinstance(v, list) or not (3 <= len(v) <= 4): problems.append(f"{cid}: needs [label, detail, fact, as]"); continue
            if not v[0].strip(): problems.append(f"{cid}: empty label")
            if bool(c["detail"]) != bool(v[1]): problems.append(f"{cid}: detail present in one and not the other")
            if bool(c["fact"]) != bool(v[2]): problems.append(f"{cid}: fact present in one and not the other")
            if v[2] and (len(v[2]) > 80 or v[2].rstrip().endswith((".", "。"))): problems.append(f"{cid}: fact over 80 chars or ends with a full stop ({len(v[2])})")
            if any(x != x.strip() for x in v): problems.append(f"{cid}: spaces at an end")
    for did, sv in todo.get("say", {}).items():
        dv = (done.get("say") or {}).get(did)
        if not dv: problems.append(f"say missing: {did}"); continue
        # What a sentence must hold: the number it is about ({t} times, {d} a difference, {v} a value) and the other tile ({x} or
        # {X}, whichever the grammar needs). {times} is allowed anywhere: the game fills it with the right form of "times".
        need = {"q": set(), "than": {"{v}"}, "up": {"{t}"}, "down": {"{t}"}, "justUp": {"{d}"}, "justDown": {"{d}"}}
        for k, en in sv.items():
            got = dv.get(k)
            if not got: problems.append(f"say {did}.{k} missing"); continue
            have = set(holes(got)); allowed = {"{x}", "{X}", "{t}", "{d}", "{v}", "{times}"}
            if not need.get(k, set()) <= have: problems.append(f"say {did}.{k} needs {sorted(need[k])}")
            if have - allowed: problems.append(f"say {did}.{k} unknown placeholder {sorted(have - allowed)}")
            if k != "q" and not ({"{x}", "{X}"} & have) and k not in ("justDown",): problems.append(f"say {did}.{k} never names the other tile")
print("ok" if not problems else "\n".join(problems[:60]) + ("\n... %d problems" % len(problems)))
