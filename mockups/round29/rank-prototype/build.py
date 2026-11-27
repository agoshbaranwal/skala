import json, html, os
P = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(P, "src.html"), encoding="utf-8").read()
tiles = json.load(open(os.path.join(P, "tiles.json"), encoding="utf-8"))
cr = json.load(open(os.path.join(P, "credits.json"), encoding="utf-8"))
items = []
for t in tiles:
    c = cr.get(t["id"])
    if not c: continue
    items.append(f'<li>{html.escape(t["n"])}: <a href="{html.escape(c.get("page") or "#")}">{html.escape(c.get("author") or "unknown")}</a>, {html.escape(c.get("licence") or "")}</li>')
inject = "const TILES = " + json.dumps(tiles, ensure_ascii=True) + ";\nconst CREDITS = " + json.dumps("".join(items), ensure_ascii=True) + ";"
out = src.replace("/*TILES*/", inject)
open(os.path.join(P, "index.html"), "w", encoding="utf-8").write(out)
skel = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
open(os.path.join(P, "test.html"), "w", encoding="utf-8").write(skel + out + "</body></html>")
print("built", len(out), "bytes,", len(tiles), "tiles,", len(items), "credits")
