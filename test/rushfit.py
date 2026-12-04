#!/usr/bin/env python3
"""Does every card's description fit the two lines a Rush card gives it?

Rush (src/more.js) shows two cards side by side; each card's plate has the name (b) and the description (small, the
card's `detail`), and the description is clamped to two lines (src/table.css, src/look.css; JD12 in ROUND30.md). A detail
longer than that ends in an ellipsis. This opens a real Rush game in headless Chrome (tools/cdp.py: no tab anywhere,
nothing left running), then writes every card of every live deck (dist/decks.json, in the game's language, laid over by
the game's own TriviwI18n.applyDecks) into the first card's plate and reads whether the description is clamped
(scrollHeight past clientHeight). "Tight" means it fits, but not with 4 px less width (a phone that sets Inter a hair
wider would cut it): new lines should not be tight.

Run after `node scripts/build.mjs`:
  python3 test/rushfit.py                     English at 390x844 and 320x640 (phone, dpr 2)
  python3 test/rushfit.py --langs all         every language at 390x844; writes test/out/rushfit-langs.json
  python3 test/rushfit.py --langs de,ru --sizes 390x844,320x640
  python3 test/rushfit.py --list 40           list up to 40 clamped ids per run (default 20; 0 lists none)
  python3 test/rushfit.py --try new.json      English at 390x844 with these details in place ({"card-id": "new detail"});
                                              reports each tried line that is clamped or tight, and house-rule slips
Every run's full result goes to test/out/rushfit.json (ids, details, lines needed). The exit code is 1 when English at
390x844 was measured and has a clamped description (the bar), or a tried line is clamped or tight; other languages and
sizes are reported only.
"""
import argparse, json, os, re, sys, threading, time, http.server, socketserver

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUT = os.path.join(HERE, "out")
sys.path.insert(0, os.path.join(REPO, "tools"))
import cdp as _cdp  # noqa: E402
_cdp.INIT_SCRIPT = "try { delete Document.prototype.startViewTransition; } catch (e) {}"
# The Terms of Use are accepted once (src/more.js termsAsk); these browsers start with them accepted (as play.py does).
_cdp.INIT_SCRIPT += "; try { if (localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); } catch (e) {}"
_cdp.TIMEZONE = "Asia/Kolkata"  # as play.py: a phone in India, whatever this machine's clock says
from cdp import Chrome  # noqa: E402

ALL_LANGS = "en es pt fr de it nl ru tr id ja ko zh hi".split()
SLACK = 4  # px of width a new line must spare

class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=REPO, **k)
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(s, *a): pass

def serve():
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, "http://127.0.0.1:%d/" % srv.server_address[1]

# Every card in the game's language, measured on the first Rush card's plate. Fonts are all loaded first, so a webfont
# that would only come in for one script (Cyrillic, Devanagari) never measures in a fallback face.
MEASURE_JS = r"""return (async () => {
  const I = window.TriviwI18n, want = %s, tried = %s, SLACK = %d;
  if (!I || I.lang !== want) return { error: 'game language is ' + (I && I.lang) + ', wanted ' + want };
  await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
  await document.fonts.ready;
  const all = await fetch('dist/decks.json', { cache: 'no-store' }).then((r) => r.json());
  if (want !== 'en') await I.loadCards();
  I.applyDecks(all.decks);
  const cards = [...document.querySelectorAll('.ru-x-tot .ru-x-pick')];
  if (cards.length < 2) return { error: 'no Rush cards on screen (' + cards.length + ')' };
  const card = cards[0], plate = card.querySelector('.ru-x-plate'), b = plate.querySelector('b');
  let s = plate.querySelector('small');
  if (!s) { s = document.createElement('small'); plate.append(s); }
  const cs = getComputedStyle(s), lh = parseFloat(cs.lineHeight) || 16;
  const out = { lang: want, w: innerWidth, h: innerHeight, plate: plate.getBoundingClientRect().width, text: s.clientWidth, cardW: [cards[0].getBoundingClientRect().width, cards[1].getBoundingClientRect().width],
    font: cs.fontSize + '/' + cs.lineHeight + ' ' + cs.fontWeight + ' ' + cs.fontFamily.split(',')[0], clampLines: cs.webkitLineClamp, total: 0, empty: 0, clamped: [], tight: [], tried: [], decks: all.decks.length };
  const over = () => s.scrollHeight > s.clientHeight + 1;
  for (const d of all.decks) for (const c of d.cards) {
    out.total++;
    const mine = tried && Object.prototype.hasOwnProperty.call(tried, c.id), detail = mine ? tried[c.id] : c.detail;
    if (!detail) { out.empty++; continue; }
    b.textContent = c.label; s.textContent = detail;
    const row = { id: c.id, deck: d.id, label: c.label, detail: detail, lines: Math.round(s.scrollHeight / lh) };
    if (over()) { out.clamped.push(row); row.fit = 'clamped'; }
    else { s.style.paddingRight = SLACK + 'px'; if (over()) { out.tight.push(row); row.fit = 'tight'; } else row.fit = 'ok'; s.style.paddingRight = ''; }
    if (mine) out.tried.push(Object.assign({ value: c.value, fact: c.fact || '' }, row));
  }
  out.widthHeld = Math.abs(plate.getBoundingClientRect().width - out.plate) < 0.5;
  return out;
})();
"""

def measure(base, lang, w, h, tried=None):
    with Chrome(w, h, mobile=True) as c:
        c.resize(w, h, mobile=True, dpr=2)
        c.goto(base + "config.js", settle=0.05)
        seed = {"installNudge": "done", "hintsSeen": True, "lang": lang, "dlAsked": "later", "favsAsked": True, "terms": "2026-12-04"}
        c.eval("localStorage.clear(); for (const [k, v] of Object.entries(%s)) localStorage.setItem('rankup:rankup:' + k, JSON.stringify(v));"
               "['rush','fastest','survival','groups'].forEach((w) => localStorage.setItem('rankup:rankup:coach:demo:' + w, 'true')); return 1" % json.dumps(seed))
        c.goto(base + "index.html", settle=0.2)
        t0 = time.time()
        while time.time() - t0 < 12 and c.eval("const r = document.querySelector('.ru'); return r ? r.dataset.state : null") != "home": time.sleep(0.08)
        # All topics, the Rush chip with its 60-second clock, then a category's card (as test/play.py start() does).
        c.eval("document.querySelector('[data-act=topics]').click(); return 1"); time.sleep(0.4)
        c.eval("const ch = document.querySelector('.ru-waychip[data-way=rush]'); if (ch && ch.getAttribute('aria-checked') !== 'true') (ch.querySelector('.main') || ch).click();"
               "const ck = document.querySelector('[data-act=clock]'); if (ck) { ck.click(); const m = document.querySelector('[data-clock=\"60\"]'); if (m) m.click(); } return 1"); time.sleep(0.2)
        ok = c.eval("const b = document.querySelector('.ru-regions .ru-ccard[data-deck=height] .go') || document.querySelector('.ru-regions .ru-ccard .go'); if (!b) return false; b.click(); return true")
        if not ok: return {"error": "no category card on All topics"}
        t0 = time.time()
        while time.time() - t0 < 8 and c.eval("return document.querySelectorAll('.ru-x-tot .ru-x-pick').length") < 2: time.sleep(0.08)
        time.sleep(0.5)  # the pair has slid in
        return c.eval(MEASURE_JS % (json.dumps(lang), json.dumps(tried), SLACK), timeout=120)

# The house rules for a detail (decks/HOW-TO-WRITE-A-DECK.md, docs/translation/BRIEF-R29.md): describe, never rank; no
# full stop at the end; at most 60 characters; never the card's own number.
RANKING = re.compile(r"(?i)\b(largest|biggest|smallest|fastest|slowest|highest|lowest|tallest|shortest|longest|oldest|newest|youngest|heaviest|lightest|richest|deepest|hottest|coldest|busiest|best-selling|most|least|record)\b")
def lint(row):
    d, slips = row["detail"], []
    if d != d.strip() or "  " in d: slips.append("spacing")
    if d.endswith("."): slips.append("full stop at the end")
    if len(d) > 60: slips.append("over 60 characters")
    m = RANKING.search(d)
    if m: slips.append("ranks (%s)" % m.group(0))
    v = row.get("value")
    if isinstance(v, (int, float)) and re.search(r"(?<!\d)%s(?!\d)" % re.escape(str(int(v)) if float(v).is_integer() else str(v)), d): slips.append("gives its number away")
    if row.get("fact") and d == row["fact"]: slips.append("repeats the fact")
    return slips

def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--langs", default="en", help="comma list, or all (default en)")
    ap.add_argument("--sizes", default=None, help="comma list of WxH (default 390x844,320x640 for English alone, else 390x844)")
    ap.add_argument("--list", type=int, default=20, help="clamped ids to print per run")
    ap.add_argument("--try", dest="tryfile", default=None, help="JSON {card id: new detail} to measure in English at 390x844")
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    srv, base = serve()
    try:
        if a.tryfile:
            tried = json.load(open(a.tryfile))
            r = measure(base, "en", 390, 844, tried)
            if r.get("error"): print("ERROR", r["error"]); return 1
            unknown = sorted(set(tried) - {x["id"] for x in r["tried"]})
            bad = 0
            for x in r["tried"]:
                slips = lint(x) + ([] if x["fit"] == "ok" else [x["fit"] + (" (%d lines)" % x["lines"] if x["fit"] == "clamped" else "")])
                if slips: bad += 1; print("  %-22s %-40s %s" % (x["id"], x["detail"], "; ".join(slips)))
            if unknown: print("  not a live card:", ", ".join(unknown)); bad += len(unknown)
            print("tried %d lines: %d fit with %d px to spare and keep the house rules, %d need another go" % (len(tried), len(tried) - bad, SLACK, bad))
            return 1 if bad else 0
        langs = ALL_LANGS if a.langs == "all" else [x.strip() for x in a.langs.split(",") if x.strip()]
        sizes = a.sizes or ("390x844,320x640" if langs == ["en"] else "390x844")
        sizes = [tuple(int(n) for n in s.split("x")) for s in sizes.split(",")]
        runs, bar_failed = [], False
        for lang in langs:
            for w, h in sizes:
                r = None
                for attempt in (1, 2):  # another session's reaper can kill a headless Chrome mid-run: one retry
                    try: r = measure(base, lang, w, h); break
                    except Exception as e:
                        r = {"error": str(e)}
                        if attempt == 1: print("  retrying %s %dx%d after: %s" % (lang, w, h, e), flush=True)
                r.update({"lang": lang, "size": "%dx%d" % (w, h)})
                runs.append(r)
                if r.get("error"):
                    print("%s %dx%d: ERROR %s" % (lang, w, h, r["error"]), flush=True)
                    if lang == "en" and (w, h) == (390, 844): bar_failed = True
                    continue
                n = len(r["clamped"])
                print("%s %dx%d: %d of %d details clamped past %s lines, %d tight (%d cards without one; %d decks; text %d px, %s; width held: %s)"
                      % (lang, w, h, n, r["total"] - r["empty"], r["clampLines"], len(r["tight"]), r["empty"], r["decks"], r["text"], r["font"], r["widthHeld"]), flush=True)
                for x in r["clamped"][:a.list]: print("   %-22s %d lines  %s" % (x["id"], x["lines"], x["detail"]), flush=True)
                if n > a.list and a.list: print("   ... and %d more (test/out/rushfit.json)" % (n - a.list), flush=True)
                if lang == "en" and (w, h) == (390, 844) and n: bar_failed = True
        json.dump(runs, open(os.path.join(OUT, "rushfit.json"), "w"), ensure_ascii=False, indent=1)
        # Per language at 390x844: the clamped ids, for a translation batch to shorten those translations.
        at390 = [r for r in runs if r.get("size") == "390x844" and not r.get("error")]
        if len(at390) > 1:
            by = {r["lang"]: {"count": len(r["clamped"]), "of": r["total"] - r["empty"], "ids": [x["id"] for x in r["clamped"]],
                              "details": {x["id"]: x["detail"] for x in r["clamped"]}} for r in at390}
            json.dump({"size": "390x844", "measured": time.strftime("%Y-%m-%d %H:%M"), "langs": by}, open(os.path.join(OUT, "rushfit-langs.json"), "w"), ensure_ascii=False, indent=1)
            print("per language at 390x844:", ", ".join("%s %d" % (k, v["count"]) for k, v in by.items()), "(test/out/rushfit-langs.json)")
        return 1 if bar_failed else 0
    finally:
        srv.shutdown()

if __name__ == "__main__":
    sys.exit(main())
