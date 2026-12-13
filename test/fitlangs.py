"""Every tile in every language, measured on the real tile and the real tray at each layout width."""
import sys, os, json, time, threading, http.server, socketserver
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, REPO + "/tools")
import cdp as _cdp
_cdp.INIT_SCRIPT = "try { delete Document.prototype.startViewTransition; } catch (e) {}"
# Round 30 (4 Dec 2026): the Terms of Use are accepted once (src/more.js termsAsk); every page these browsers open starts
# with them accepted, unless the tab says noTerms (final.py round30_terms tests the sheet itself).
TERMS_SEED = "; try { if (!sessionStorage.getItem('noTerms') && localStorage.getItem('rankup:rankup:terms') === null) localStorage.setItem('rankup:rankup:terms', '\"2026-12-04\"'); if (!sessionStorage.getItem('noTour') && localStorage.getItem('rankup:rankup:coach:modes') === null) localStorage.setItem('rankup:rankup:coach:modes', 'true'); } catch (e) {}"
_cdp.INIT_SCRIPT += TERMS_SEED
from cdp import Chrome
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=REPO, **k)
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(s, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Q); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{port}/"
LANGS = sys.argv[1:] or "en es pt fr de it nl ru tr id ja ko zh hi".split()
JS = r"""
  const code = document.documentElement.dataset.lang;
  return Promise.all([fetch('dist/decks.json').then(r => r.json()), code === 'en' ? {decks: {}} : fetch('dist/lang/' + code + '.json').then(r => r.json())]).then(([all, L]) => {
    const out = { overV: [], overL: [], overN: [], smallest: 99, total: 0, spillN: [] };
    const E = window.RankUpEngine, R = window.RankUp;
    const v = document.querySelector('.ru-tile .v'), l = document.querySelector('.ru-tile .l');
    const nm = document.querySelector('.ru-hand-name'), tx = document.querySelector('.ru-hand-text'), hand = document.querySelector('.ru-hand');
    for (const d of all.decks) {
      const tr = (L.decks[d.id] || {}).cards || {};
      for (const c of d.cards) {
        out.total++;
        const x = tr[c.id] || [], label = x[0] || c.label;
        const f = E.format(c.value, d.format);
        v.textContent = f; R.fitText(v, R.MIN_VALUE_PX);
        out.smallest = Math.min(out.smallest, parseFloat(getComputedStyle(v).fontSize));
        if (v.scrollWidth > v.clientWidth + 0.5) out.overV.push(d.id + ': ' + f);
        l.textContent = label;
        if (label.length > 15) R.fitName(l, R.MIN_LABEL_PX); else l.style.fontSize = ""; if (l.scrollHeight > l.clientHeight + 1) out.overL.push(label);
        nm.textContent = label;
        R.fitName(nm, R.MIN_HAND_PX); if (nm.scrollHeight > nm.clientHeight + 1) out.overN.push(label);
        const hb = hand.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(nm);
        let right = 0; for (const b of r.getClientRects()) right = Math.max(right, b.right);
        const qb = hand.querySelector('.ru-q'); const qs = qb && getComputedStyle(qb).position === 'absolute' ? qb.getBoundingClientRect().left : hb.right;
        if (right > qs + 1) out.spillN.push(label);
      }
    }
    return out;
  });
"""
W = [(320, 640, True), (360, 780, True), (390, 844, True), (430, 900, True), (768, 1024, False), (1024, 768, False), (1280, 860, False)]
for lang in LANGS:
    row = []
    for w, h, mob in W:
        with Chrome(w, h, mobile=mob) as c:
            c.resize(w, h, mobile=mob, dpr=2)
            c.goto(BASE + "config.js", settle=.05)
            c.eval("localStorage.clear(); for (const [k,v] of Object.entries({installNudge:'done',hintsSeen:true,lang:%s})) localStorage.setItem('rankup:rankup:'+k, JSON.stringify(v)); return 1" % json.dumps(lang))
            c.goto(BASE, settle=.1)
            t0 = time.time()
            while time.time() - t0 < 10 and not c.eval("const r=document.querySelector('.ru');return !!r&&r.dataset.state==='home'"): time.sleep(.06)
            c.eval("return document.fonts.ready.then(() => 1)"); time.sleep(.3)
            c.eval("document.querySelector('[data-act=topics]').click(); document.querySelector('.ru-regions .ru-cat[data-deck=height]').click(); document.querySelector('.ru-psway[data-way=classic]').click(); document.querySelector('.ru-psplay').click(); return 1"); time.sleep(.9)
            r = c.eval(JS)
            row.append((w, len(r["overL"]), len(r["overN"]), len(r["spillN"]), len(r["overV"]), r["smallest"]))
            print(lang, w, "tile-names-cut", len(r["overL"]), "| tray-names-cut", len(r["overN"]), "| tray-spill", len(r["spillN"]), "| numbers-cut", len(r["overV"]), "| smallest", r["smallest"], "|", r["overL"][:12], r["overN"][:12], r["spillN"][:2], flush=True)
