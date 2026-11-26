"""Pictures on cards (Round 26). His tester: "Would be awesome if you could add such interactive features too instead of
'just' sorting text"; his pick (26 Nov 2026): "After launch, pictures first". The research (research_notes/Round 26/
pictures_audio.md): a photo of the thing itself makes size comparisons faster; decoration does nothing. Free licences only
(Wikipedia's page image with pilicense=free, i.e. public domain or CC on Commons), each credited; never a living person,
a logo, a poster, an album cover or a crest.

  python3 tools/pics.py find      every eligible card -> its Wikipedia page image and Commons credit (cache in .cache/pics)
  python3 tools/pics.py fetch     download, crop to a square, 192 px WebP -> pics/<deck>/<card>.webp
  python3 tools/pics.py sheets    contact sheets for checking by eye -> .cache/pics/sheets/<deck>-<n>.png
  python3 tools/pics.py credits   data/pics/credits.json from what was fetched and not rejected (data/pics/rejected.json)
  python3 tools/pics.py verify    before a release: re-read every credited picture's author and licence on Commons; fails
                                  on a changed licence, a licence we may not use, or a file that is gone (Round 27)

Requests carry a generic client name only (no personal data)."""
import json, os, re, sys, time, urllib.parse, urllib.request, io, html

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(REPO, ".cache", "pics")
OUT = os.path.join(REPO, "pics")
DATA = os.path.join(REPO, "data", "pics")
UA = "SkalaPictures/1.0 (https://playskala.vercel.app)"
SIZE = 192

# Categories whose cards are things or places (never people, films, albums, games, brands' logos or crests).
DECKS = ["animalweight", "area", "caffeine", "calories", "sugar", "water", "preptime", "depth", "distance", "elevation", "height",
         "horsepower", "inventions", "landmarks", "lifespan", "melting", "pregnancy", "population", "rivers", "space", "speed",
         "temperature", "weight", "stadiums", "cricketgrounds",
         # Round 26's new categories, as they arrive
         "citiesin", "citiesde", "citieses", "citiesfr", "citiesit", "citiesnl", "hillstations", "tallin", "landmarksin",
         "islands", "airports", "grounds", "trains", "carbike"]

def get(url, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(2 * (i + 1) ** 2)

def api(host, params):
    params = dict(params, format="json", formatversion="2")
    return json.loads(get("https://%s/w/api.php?%s" % (host, urllib.parse.urlencode(params))))

def title_of_source(src):
    m = re.match(r"https://en\.wikipedia\.org/wiki/([^?#]+)", src or "")
    if m: return urllib.parse.unquote(m.group(1)).replace("_", " ")
    m = re.match(r"https://en\.wikipedia\.org/w/index\.php\?(.+)", src or "")
    if m:
        q = urllib.parse.parse_qs(m.group(1))
        if "title" in q: return q["title"][0].replace("_", " ")
    return None

def load_decks():
    idx = json.load(open(os.path.join(REPO, "decks", "index.json")))
    out = {}
    for d in idx["decks"]:
        if d["id"] in DECKS:
            out[d["id"]] = json.load(open(os.path.join(REPO, "decks", d["file"])))
    return out

def page_images(titles):
    """title -> {title, file, thumb}; follows redirects; skips disambiguation pages (the API takes 50 titles a request)."""
    if len(titles) > 50:
        out = {}
        for k in range(0, len(titles), 50): out.update(page_images(titles[k:k + 50])); time.sleep(1)
        return out
    out = {}
    r = api("en.wikipedia.org", {"action": "query", "prop": "pageimages|pageprops", "piprop": "thumbnail|name", "pithumbsize": "500",
                                 "pilicense": "free", "ppprop": "disambiguation", "redirects": "1", "titles": "|".join(titles)})
    q = r.get("query", {})
    back = {}
    for n in q.get("normalized", []): back[n["to"]] = n["from"]
    for rd in q.get("redirects", []): back[rd["to"]] = back.get(rd["from"], rd["from"])
    for p in q.get("pages", []):
        if p.get("missing") or "disambiguation" in (p.get("pageprops") or {}): continue
        t = p["title"]; asked = back.get(t, t)
        while asked in back and back[asked] != asked: asked = back[asked]
        if p.get("pageimage") and p.get("thumbnail"):
            out[asked] = {"title": t, "file": p["pageimage"], "thumb": p["thumbnail"]["source"]}
        else:
            out[asked] = {"title": t, "file": None}
    return out

def strip(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def credits_for(files):
    out = {}
    r = api("commons.wikimedia.org", {"action": "query", "prop": "imageinfo", "iiprop": "extmetadata|url", "titles": "|".join("File:" + f for f in files),
                                      "iiextmetadatafilter": "Artist|LicenseShortName|LicenseUrl|Credit|AttributionRequired|UsageTerms|Restrictions|ObjectName"})
    for p in r.get("query", {}).get("pages", []):
        name = p["title"][5:]
        ii = (p.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata") or {}
        val = lambda k: strip((m.get(k) or {}).get("value", ""))
        out[name.replace(" ", "_")] = out[name] = {"author": val("Artist") or "Unknown", "licence": val("LicenseShortName"), "licenceUrl": val("LicenseUrl"),
                                                   "page": ii.get("descriptionurl", ""), "restrictions": val("Restrictions")}
    return out

def find():
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, "found.json")
    found = json.load(open(path)) if os.path.exists(path) else {}
    decks = load_decks()
    want = []
    retry = "--retry" in sys.argv  # look again for cards that found nothing (a failed request leaves them empty)
    for did, d in decks.items():
        for c in d["cards"]:
            if c["id"] in found and not (retry and not found[c["id"]].get("file") and not found[c["id"]].get("title")): continue
            want.append((did, c))
    print(len(want), "cards to look up")
    for i in range(0, len(want), 40):
        batch = want[i:i + 40]
        titles = []
        for did, c in batch:
            titles.append(c["label"])
            s = title_of_source(c.get("source"))
            if s and not s.lower().startswith("list of"): titles.append(s)
        res = page_images(sorted(set(titles)))
        for did, c in batch:
            hit = res.get(c["label"])
            s = title_of_source(c.get("source"))
            if (not hit or not hit.get("file")) and s and not s.lower().startswith("list of"): hit = res.get(s) or hit
            found[c["id"]] = dict(hit or {"file": None}, deck=did, label=c["label"])
        files = sorted({found[c["id"]]["file"] for _, c in batch if found[c["id"]].get("file")})
        if files:
            cr = credits_for(files)
            for _, c in batch:
                f = found[c["id"]].get("file")
                if f: found[c["id"]]["credit"] = cr.get(f) or cr.get(f.replace("_", " "))
        json.dump(found, open(path, "w"), indent=1)
        time.sleep(1)
    have = sum(1 for v in found.values() if v.get("file"))
    print("found pictures for", have, "of", len(found))

def fetch():
    from PIL import Image
    found = json.load(open(os.path.join(CACHE, "found.json")))
    n = 0
    for cid, v in found.items():
        if not v.get("file"): continue
        out = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(out): continue
        raw = os.path.join(CACHE, "raw", cid)
        if not os.path.exists(raw):
            os.makedirs(os.path.dirname(raw), exist_ok=True)
            try: open(raw, "wb").write(get(v["thumb"]))
            except Exception as e: print("could not fetch", cid, e); continue
            time.sleep(0.3)
        try:
            im = Image.open(raw)
            im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
            if im.mode == "RGBA":  # a transparent drawing (a flag, a planet) sits on white
                bg = Image.new("RGB", im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
            w, h = im.size; s = min(w, h)
            top = 0 if h > w * 1.25 else (h - s) // 2  # a tall picture keeps its top (towers, people's faces never: none here)
            im = im.crop(((w - s) // 2, top, (w - s) // 2 + s, top + s)).resize((SIZE, SIZE), Image.LANCZOS)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            im.save(out, "WEBP", quality=72, method=6)
            n += 1
        except Exception as e:
            print("could not convert", cid, e)
    print("wrote", n, "pictures")

def sheets():
    from PIL import Image, ImageDraw, ImageFont
    found = json.load(open(os.path.join(CACHE, "found.json")))
    os.makedirs(os.path.join(CACHE, "sheets"), exist_ok=True)
    try: font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 13)
    except Exception: font = ImageFont.load_default()
    by = {}
    since = float(sys.argv[sys.argv.index("--since") + 1]) if "--since" in sys.argv else 0  # only pictures made after this time
    rej_path = os.path.join(DATA, "rejected.json")
    rejected = json.load(open(rej_path)) if os.path.exists(rej_path) else {}
    seen = {}
    for cid, v in found.items():
        if v.get("file"): seen.setdefault((v["deck"], v["file"]), []).append(cid)
    shared = {c for ids in seen.values() if len(ids) > 1 for c in ids}
    for cid, v in found.items():
        if cid in rejected or cid in shared: continue  # already turned down, or dropped as a picture two cards share
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(p) and os.path.getmtime(p) > since: by.setdefault(v["deck"], []).append((cid, v, p))
    for did, items in by.items():
        items.sort(key=lambda x: int(re.sub(r"\D", "", x[0].split("-")[-1]) or 0))
        for k in range(0, len(items), 40):
            part = items[k:k + 40]
            cols, cw, ch = 8, 150, 178
            sheet = Image.new("RGB", (cols * cw, ((len(part) + cols - 1) // cols) * ch), (40, 40, 48))
            d = ImageDraw.Draw(sheet)
            for i, (cid, v, p) in enumerate(part):
                x, y = (i % cols) * cw, (i // cols) * ch
                sheet.paste(Image.open(p).resize((140, 140)), (x + 5, y + 4))
                d.text((x + 5, y + 146), cid.split("-", 1)[1] + " " + v["label"][:17], fill=(255, 255, 255), font=font)
                d.text((x + 5, y + 161), (v.get("title") or "")[:20], fill=(170, 170, 190), font=font)
            sheet.save(os.path.join(CACHE, "sheets", "%s%s-%d.png" % ("new-" if since else "", did, k // 40 + 1)))
    print("sheets for", len(by), "categories")

def credits():
    found = json.load(open(os.path.join(CACHE, "found.json")))
    rej_path = os.path.join(DATA, "rejected.json")
    rejected = json.load(open(rej_path)) if os.path.exists(rej_path) else {}
    out = {}
    # One picture on two cards of a category (two cards whose pages share a picture: "Fridge" and "Home freezer") would
    # show twice in a pair: neither card gets it.
    seen = {}
    for cid, v in found.items():
        if v.get("file"): seen.setdefault((v["deck"], v["file"]), []).append(cid)
    shared = {c for ids in seen.values() if len(ids) > 1 for c in ids}
    for cid, v in sorted(found.items()):
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if not os.path.exists(p): continue
        if cid in rejected or cid in shared:
            os.remove(p); continue
        c = v.get("credit") or {}
        lic = c.get("licence") or ""
        if not lic or re.search(r"fair use|non-free|NC|ND", lic):  # never a picture we may not reuse commercially
            os.remove(p); continue
        out[cid] = {"file": v["file"], "author": c.get("author", "Unknown")[:120], "licence": lic, "licenceUrl": c.get("licenceUrl", ""),
                    "page": c.get("page") or ("https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(v["file"]))}
    os.makedirs(DATA, exist_ok=True)
    json.dump(out, open(os.path.join(DATA, "credits.json"), "w"), indent=1, ensure_ascii=False)
    print(len(out), "credited pictures")

def verify():
    cr = json.load(open(os.path.join(DATA, "credits.json")))
    files = sorted({v["file"] for v in cr.values()})
    now = {}
    for i in range(0, len(files), 50):
        now.update(credits_for(files[i:i + 50])); time.sleep(0.5)
    bad = []
    for cid, v in sorted(cr.items()):
        n = now.get(v["file"]) or now.get(v["file"].replace("_", " "))
        if not n or not n.get("licence"): bad.append((cid, "gone or no licence on Commons", v["file"])); continue
        lic = n["licence"]
        if re.search(r"fair use|non-free|NC|ND", lic) or re.match(r"GFDL", lic, re.I): bad.append((cid, "licence we may not use: " + lic, v["file"]))
        elif lic != v["licence"]: bad.append((cid, "licence changed: %s -> %s" % (v["licence"], lic), v["file"]))
    for b in bad: print("  ", *b)
    print("%d pictures re-read on Commons, %d to look at" % (len(cr), len(bad)))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    {"find": find, "fetch": fetch, "sheets": sheets, "credits": credits, "verify": verify}[sys.argv[1]]()
