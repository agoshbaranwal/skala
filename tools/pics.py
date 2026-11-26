"""Pictures on cards (Round 26). His tester: "Would be awesome if you could add such interactive features too instead of
'just' sorting text"; his pick (26 Nov 2026): "After launch, pictures first". The research (research_notes/Round 26/
pictures_audio.md): a photo of the thing itself makes size comparisons faster; decoration does nothing. Free licences only
(Wikipedia's page image with pilicense=free, i.e. public domain or CC on Commons), each credited; never a logo, a poster,
an album cover or a crest.

Round 27 (his yes, 26 Nov 2026): photos of famous people too, Indian film stars included (he takes the personality-rights
risk). Adults only (the photo's date against the birth date on Wikidata), one person you can tell apart, a real photograph
(not a painting, a statue, a signature or a cartoon), never one that looks like they endorse something. Clubs show their
home ground (Wikidata P115), companies a building or a product (Wikidata P18, never the logo P154). Pictures are 320 px now
(the new look shows them up to ~180 CSS px wide, full-bleed on the end screen), and each has its average colour
(data/pics/colours.json) so the box shows that colour before the picture arrives. Turned down by eye (the sheets), with the
reason in data/pics/rejected.json: a brand's name or logo in view (it could read as an endorsement), a face too small, hidden
or cut, a band the square cuts, someone else as prominent, a sign or packaging instead of the thing.

  python3 tools/pics.py find [--retry] [--deck a,b]   every eligible card -> its picture and Commons credit (cache in .cache/pics)
  python3 tools/pics.py fetch [--redo] [--deck a,b]   download, crop to a square, 320 px WebP -> pics/<deck>/<card>.webp
                                                      (--redo renders every picture again from the downloads, none fetched again)
  python3 tools/pics.py faces                         where the faces are in people's photos (Apple's Vision, on this Mac)
  python3 tools/pics.py sheets [--deck a,b] [--since t]   contact sheets for checking by eye -> .cache/pics/sheets/<deck>-<n>.png
  python3 tools/pics.py credits   data/pics/credits.json from what was fetched and not rejected (data/pics/rejected.json),
                                  then data/pics/colours.json
  python3 tools/pics.py colours   data/pics/colours.json: each shipped picture's average colour (#rrggbb, sRGB)
  python3 tools/pics.py verify    before a release: re-read every credited picture's author and licence on Commons; fails
                                  on a changed licence, a licence we may not use, or a file that is gone (Round 27)

data/pics/titles.json says where a card's picture comes from when its own name and links don't find it:
{"card-id": "Wikipedia title" | "File:Commons file.jpg" | null}; null means no picture is looked for (a film, a song,
a subscription or a fee: nothing to photograph, or only a logo or a poster). A file named for a person's card still finds
their page, for who they are and when they were born (the age check).

Requests carry a generic client name only (no personal data)."""
import json, os, re, sys, time, urllib.parse, urllib.request, io, html, datetime, subprocess

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(REPO, ".cache", "pics")
OUT = os.path.join(REPO, "pics")
DATA = os.path.join(REPO, "data", "pics")
UA = "SkalaPictures/1.0 (https://playskala.vercel.app)"
SIZE = 320        # Round 27: up to ~180 CSS px wide on a 2x screen; never larger than the download's short side
QUALITY = 62
MAXBYTES = 28000  # a busy photo steps its quality down until it fits (test/pics.test.mjs holds every picture under 30 kB)
THUMB = 640       # new finds ask for 640 px (Wikimedia serves its next standard size, 960); Round 26's 500 px stay

# Categories whose cards are things or places (Round 26).
DECKS = ["animalweight", "area", "caffeine", "calories", "sugar", "water", "preptime", "depth", "distance", "elevation", "height",
         "horsepower", "inventions", "landmarks", "lifespan", "melting", "pregnancy", "population", "rivers", "space", "speed",
         "temperature", "weight", "stadiums", "cricketgrounds",
         # Round 26's new categories, as they arrive
         "citiesin", "citiesde", "citieses", "citiesfr", "citiesit", "citiesnl", "hillstations", "tallin", "landmarksin",
         "islands", "airports", "grounds", "trains", "carbike"]
OLD = list(DECKS)  # Round 26's categories: their cards keep the label-first lookup and their 500 px downloads
DECKS += [  # Round 27, wave 1: photos of the thing (no subscription, fee, ticket or stamp: data/pics/titles.json)
         "duration", "price", "pricein", "pricesde", "priceses", "pricesgb"]
DECKS += [  # Round 27's new categories: a photo of the city, the ground, the island, the mountain, the terminal, a landmark or
            # landscape of the state (never a map), the rocket or spacecraft, the thing a price is for (no subscription, fee,
            # ticket or stamp: null in data/pics/titles.json). Its TV categories (tvus, kdramas, novelas, telenovelas, anime)
            # get none: posters and stills are not free.
         "citiesau", "citiesbr", "citiesca", "citiesid", "citiesjp", "citieskr", "citiesmx", "citiesus",
         "groundsau", "groundslatam", "islandsid", "mountainseu", "airportsin", "statesin", "isro",
         "pricesat", "pricesau", "pricesbe", "pricesbr", "pricesca", "pricesch", "pricesfr", "pricesid", "pricesit", "pricesjp",
         "priceskr", "pricesmx", "pricesnl"]
# Round 27: companies and institutions show a building or a product (Wikidata's image P18; a club in the list, its ground)
COMPANIES = ["founded", "brandsde", "brandsin",
             "brandses", "brandsfr", "brandsgb", "brandsid", "brandsit", "brandsjp", "brandskr", "brandsnl", "brandsus"]
# Round 27: a football club shows its home ground (Wikidata P115, the venue's own page image), never its crest
CLUBS = ["clubfollowers", "clubsfounded", "clubsbr"]
# Round 27 (his yes): categories whose cards are people. Only a card whose page is a person (Wikidata P31 = human), or a
# band in the categories that list bands, gets a photo; brand channels, teams and clubs get none.
PEOPLE = ["birthdays", "bollywoodstars", "cricketruns", "wickets", "iplruns", "iplauction", "nbapoints", "networth", "tennisprize",
          "f1points", "transfers", "followers", "ytsubs", "kpopfollowers"]
GROUPS = ["kpopfollowers", "ytsubs", "followers"]  # a band's photo is the card (Blackpink, BTS, Coldplay)
GROUP_TYPES = {"Q215380", "Q216337", "Q641066", "Q5741069", "Q2088357", "Q105543609", "Q14514600", "Q19484"}  # musical group, boy band, girl group, rock band, ensemble, music duo...
# A sportsperson must be one of that sport (Wikidata occupation P106 or sport P641): "Steve Smith" is many people.
SPORT = {"cricketruns": ({"Q12299841"}, {"Q5375"}, "cricketer"), "wickets": ({"Q12299841"}, {"Q5375"}, "cricketer"),
         "iplruns": ({"Q12299841"}, {"Q5375"}, "cricketer"), "iplauction": ({"Q12299841"}, {"Q5375"}, "cricketer"),
         "nbapoints": ({"Q3665646"}, {"Q5372"}, "basketball"), "tennisprize": ({"Q10833314"}, {"Q847"}, "tennis"),
         "f1points": ({"Q10841764", "Q10349745"}, {"Q1968", "Q5386"}, "racing driver"),
         "transfers": ({"Q937857"}, {"Q2736"}, "footballer")}
ALL = DECKS + COMPANIES + CLUBS + PEOPLE
# A file name that says what it is: never a logo, a crest, a signature, a map or a poster on these categories.
NOT_A_PHOTO = re.compile(r"logo|crest|emblem|wordmark|badge|signature|autograph|coat[ _]of[ _]arms|\bseal\b|icon|flag[ _]of|"
                         r"\bmap\b|locator|poster|cover|banner|\.svg$|\.gif$|\.tiff?$|\.webm$|\.ogv$|\.pdf$|\.djvu$", re.I)
# Licences a game that may earn money can use (as test/pics.test.mjs): the GFDL alone is not one (it asks for its full text).
FREE = re.compile(r"^(Public domain|PD|CC0|CC BY(-SA)? [0-9.]+|CC BY-SA|CC BY|CC SA [0-9.]+|FAL|GODL-India|Copyrighted free use|Attribution|No restrictions)", re.I)
# ...and on a person's card, never a statue, a waxwork, a cartoon, a grave or a stamp
NOT_THEM = re.compile(r"\b(statues?|wax|waxwork|tussauds?|caricature|cartoon|mural|graffiti|sculpture|bust|graves?|tomb|memorial|stamps?|plaque|banknote|coins?)\b", re.I)  # on the name with spaces for _
NOT_FREE = re.compile(r"\bNC\b|\bND\b|non-?commercial|fair use|non-free", re.I)

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def only_decks():
    d = arg("--deck")
    return set(d.split(",")) if d else None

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

def sparql(q):
    return json.loads(get("https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": q, "format": "json"})))["results"]["bindings"]

def title_of_source(src):
    m = re.match(r"https://en\.wikipedia\.org/wiki/([^?#]+)", src or "")
    if m: return urllib.parse.unquote(m.group(1)).replace("_", " ")
    m = re.match(r"https://en\.wikipedia\.org/w/index\.php\?(.+)", src or "")
    if m:
        q = urllib.parse.parse_qs(m.group(1))
        if "title" in q: return q["title"][0].replace("_", " ")
    return None

def load_decks(ids=None):
    idx = json.load(open(os.path.join(REPO, "decks", "index.json")))
    out = {}
    for d in idx["decks"]:
        if d["id"] in (ids or ALL):
            out[d["id"]] = json.load(open(os.path.join(REPO, "decks", d["file"])))
    return out

def load(path, default):
    return json.load(open(path)) if os.path.exists(path) else default

def page_images(titles, size=500):
    """title -> {title, file, thumb, qid}; follows redirects; skips disambiguation pages (the API takes 50 titles a request)."""
    titles = [t for t in titles if t]
    if len(titles) > 50:
        out = {}
        for k in range(0, len(titles), 50): out.update(page_images(titles[k:k + 50], size)); time.sleep(1)
        return out
    out = {}
    if not titles: return out
    r = api("en.wikipedia.org", {"action": "query", "prop": "pageimages|pageprops", "piprop": "thumbnail|name", "pithumbsize": str(size),
                                 "pilicense": "free", "ppprop": "disambiguation|wikibase_item", "redirects": "1", "titles": "|".join(titles)})
    q = r.get("query", {})
    back = {}
    for n in q.get("normalized", []): back[n["to"]] = n["from"]
    for rd in q.get("redirects", []): back[rd["to"]] = back.get(rd["from"], rd["from"])
    for p in q.get("pages", []):
        if p.get("missing") or "disambiguation" in (p.get("pageprops") or {}): continue
        t = p["title"]; asked = back.get(t, t)
        while asked in back and back[asked] != asked: asked = back[asked]
        qid = (p.get("pageprops") or {}).get("wikibase_item")
        if p.get("pageimage") and p.get("thumbnail"):
            out[asked] = {"title": t, "file": p["pageimage"], "thumb": p["thumbnail"]["source"], "qid": qid}
        else:
            out[asked] = {"title": t, "file": None, "qid": qid}
    return out

def strip(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def credits_for(files, width=None):
    """Commons file -> its author, licence, page and the date the photo was taken (and a thumbnail when width is given)."""
    files = [f for f in files if f]
    if len(files) > 50:
        out = {}
        for k in range(0, len(files), 50): out.update(credits_for(files[k:k + 50], width)); time.sleep(0.5)
        return out
    out = {}
    if not files: return out
    p = {"action": "query", "prop": "imageinfo", "iiprop": "extmetadata|url|size", "titles": "|".join("File:" + f for f in files),
         "iiextmetadatafilter": "Artist|LicenseShortName|LicenseUrl|Credit|AttributionRequired|UsageTerms|Restrictions|ObjectName|DateTimeOriginal|ImageDescription"}
    if width: p["iiurlwidth"] = str(width)
    r = api("commons.wikimedia.org", p)
    for p in r.get("query", {}).get("pages", []):
        name = p["title"][5:]
        ii = (p.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata") or {}
        val = lambda k: strip((m.get(k) or {}).get("value", ""))
        c = {"author": val("Artist") or "Unknown", "licence": val("LicenseShortName"), "licenceUrl": val("LicenseUrl"),
             "page": ii.get("descriptionurl", ""), "restrictions": val("Restrictions")}
        if val("DateTimeOriginal"): c["taken"] = val("DateTimeOriginal")[:60]
        if val("ImageDescription"): c["about"] = val("ImageDescription")[:200]
        if width and ii.get("thumburl"): c["thumb"] = ii["thumburl"]
        out[name.replace(" ", "_")] = out[name] = c
    return out

def wikidata(qids):
    """qid -> {p31, p106, p641 (sets), born (YYYY-MM-DD), img (a Commons file), venues [(qid, enwiki title)]}"""
    qids = sorted({q for q in qids if q})
    out = {}
    for k in range(0, len(qids), 60):
        part = qids[k:k + 60]
        vals = " ".join("wd:" + q for q in part)
        rows = sparql("""SELECT ?item (GROUP_CONCAT(DISTINCT STRAFTER(STR(?c),"entity/");separator=" ") AS ?p31)
          (GROUP_CONCAT(DISTINCT STRAFTER(STR(?o),"entity/");separator=" ") AS ?p106)
          (GROUP_CONCAT(DISTINCT STRAFTER(STR(?s),"entity/");separator=" ") AS ?p641)
          (MIN(?b) AS ?born) (MAX(?mb) AS ?youngest) (SAMPLE(?i) AS ?img) WHERE { VALUES ?item { %s }
          OPTIONAL { ?item wdt:P31 ?c } OPTIONAL { ?item wdt:P106 ?o } OPTIONAL { ?item wdt:P641 ?s }
          OPTIONAL { ?item wdt:P569 ?b } OPTIONAL { ?item wdt:P18 ?i } OPTIONAL { ?item wdt:P527 ?m . ?m wdt:P569 ?mb } } GROUP BY ?item""" % vals)
        for r in rows:
            q = r["item"]["value"].rsplit("/", 1)[1]
            v = lambda k: (r.get(k) or {}).get("value", "")
            img = v("img")
            out[q] = {"p31": set(v("p31").split()), "p106": set(v("p106").split()), "p641": set(v("p641").split()),
                      "born": v("born")[:10] or None, "youngest": v("youngest")[:10] or None, "img": urllib.parse.unquote(img.rsplit("/", 1)[1]) if img else None, "venues": []}
        time.sleep(1)
        rows = sparql("""SELECT ?item ?venue ?article ?rank WHERE { VALUES ?item { %s } ?item p:P115 ?st . ?st ps:P115 ?venue ; wikibase:rank ?rank .
          FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?st pq:P582 ?end }
          OPTIONAL { ?article schema:about ?venue ; schema:isPartOf <https://en.wikipedia.org/> } }""" % vals)
        for r in sorted(rows, key=lambda r: 0 if r["rank"]["value"].endswith("PreferredRank") else 1):
            q = r["item"]["value"].rsplit("/", 1)[1]
            art = (r.get("article") or {}).get("value")
            if q in out and art: out[q]["venues"].append(urllib.parse.unquote(art.rsplit("/wiki/", 1)[1]).replace("_", " "))
        time.sleep(1)
    return out

def taken_date(s):
    """The earliest day a Commons 'date taken' could mean: '2019-05-04 12:00' -> 2019-05-04, 'May 2019' -> 2019-05-01,
    '2019' -> 2019-01-01. None when it names no year."""
    if not s: return None
    m = re.search(r"\b(1[89]\d\d|20\d\d)-(\d\d)(?:-(\d\d))?", s)
    if m: return datetime.date(int(m.group(1)), max(1, min(12, int(m.group(2)))), max(1, min(28, int(m.group(3) or 1))))
    months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
    m = re.search(r"\b(%s)[a-z]*\.?\s+(?:\d{1,2},?\s+)?(1[89]\d\d|20\d\d)\b" % "|".join(months), s, re.I)
    if m: return datetime.date(int(m.group(2)), months.index(m.group(1).lower()[:3]) + 1, 1)
    m = re.search(r"\b(1[89]\d\d|20\d\d)\b", s)
    return datetime.date(int(m.group(1)), 1, 1) if m else None

def age_on_photo(v):
    """How old the person was when the photo was taken, at the least (None when the date or the birth is unknown)."""
    born = v.get("born")
    if not born or not re.match(r"\d{4}-\d\d-\d\d", born): return None
    t = taken_date((v.get("credit") or {}).get("taken"))
    if not t:  # Commons has no date: the file's name often has one ("20240314_Lisa_07.jpg", "250307_Taeyeon", "in March 2026")
        f = (v.get("file") or "").replace("_", " ")
        m = re.match(r"(20\d\d)(\d\d)(\d\d)\b", f) or re.match(r"(\d\d)(\d\d)(\d\d)\b", f)
        if m and 1 <= int(m.group(2)) <= 12 and 1 <= int(m.group(3)) <= 31:
            y = int(m.group(1)); y = y + 2000 if y < 100 else y
            if 2000 <= y <= datetime.date.today().year: t = datetime.date(y, int(m.group(2)), 1)
        t = t or taken_date(f)
    if not t: return None
    b = datetime.date(int(born[:4]), max(1, int(born[5:7])), max(1, min(28, int(born[8:10]))))
    return (t - b).days / 365.25

def adult(v):
    """A photo of a person ships only when it was taken at 18 or later: a dated photo (Commons' date, else a date in the
    file's name) at 18 or more; an undated one only of someone born before 1990, 18 by 2008, and then only when the eye
    (tools/pics.py sheets) sees an adult. Anyone younger needs a dated photo. A band counts its youngest member
    (Wikidata P527), former members too."""
    a = age_on_photo(v)
    if a is not None: return a >= 18
    born = v.get("born")
    return bool(born and born[:4].isdigit() and int(born[:4]) < 1990)

def candidates(did, c, over):
    """Wikipedia titles to try for a card, best first."""
    if c["id"] in over:
        o = over[c["id"]]
        if not o: return []
        if not (o.startswith("File:") and did in PEOPLE): return [o]
        return [o] + candidates(did, c, {})  # a photo named for a person: their page still says who they are and when born
    label = c["label"]
    if did == "transfers": label = re.sub(r" to .*$", "", label)
    srcs = [title_of_source(c.get("factSource")), title_of_source(c.get("source"))]
    srcs = [s for s in srcs if s and not s.lower().startswith("list of")]
    order = [label] + srcs if did in OLD else srcs + [label]
    out = []
    for t in order:
        if t and t not in out: out.append(t)
    if did in SPORT: out.append("%s (%s)" % (label, SPORT[did][2]))
    if did == "bollywoodstars": out += ["%s (actor)" % label, "%s (actress)" % label]
    return out

def is_person(did, wd):
    """'human' or 'group' for a page that is one, else None; a sportsperson must be of the category's sport."""
    if not wd: return None
    if "Q5" in wd["p31"]:
        if did in SPORT:
            occ, sport, _ = SPORT[did]
            if not (wd["p106"] & occ or wd["p641"] & sport): return None
        return "human"
    if did in GROUPS and wd["p31"] & GROUP_TYPES: return "group"
    return None

def find():
    """Round 26's cards keep what they found; Round 27's categories (people, clubs, companies, wave 1) look up their pages,
    Wikidata (who or what the page is) and Commons (the credit, the date the photo was taken)."""
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, "found.json")
    found = load(path, {})
    over = load(os.path.join(DATA, "titles.json"), {})
    rejected = load(os.path.join(DATA, "rejected.json"), {})
    only = only_decks()
    decks = load_decks(only)
    retry = "--retry" in sys.argv  # look again for cards that found nothing (a failed request leaves them empty)
    want = []
    for did, d in decks.items():
        for c in d["cards"]:
            cid = c["id"]
            if cid in rejected and cid not in over: continue
            if cid in found:
                f = found[cid]
                changed = cid in over and f.get("asked") != over[cid]  # titles.json names a new page for it: look again
                if not changed and not (retry and not f.get("file") and not f.get("title")): continue
            want.append((did, c))
    print(len(want), "cards to look up")
    for i in range(0, len(want), 40):
        batch = want[i:i + 40]
        new = any(did not in OLD for did, _ in batch)
        size = THUMB if new else 500
        cands = {c["id"]: candidates(did, c, over) for did, c in batch}
        pages = page_images(sorted({t for ts in cands.values() for t in ts if not t.startswith("File:")}), size)
        wd = wikidata([p.get("qid") for p in pages.values()]) if new else {}
        venue_pages = {}
        if any(did in CLUBS + COMPANIES for did, _ in batch):
            vt = sorted({v for p in pages.values() for v in (wd.get(p.get("qid")) or {}).get("venues", [])[:1]})
            venue_pages = page_images(vt, size)
        for did, c in batch:
            cid = c["id"]
            hit, kind, born, direct = None, None, None, None
            for t in cands[cid]:
                kind, born = None, None
                if t.startswith("File:"):  # a Commons file named in titles.json
                    direct = t[5:].replace(" ", "_")
                    if did in PEOPLE: continue
                    hit = {"title": t, "file": direct, "thumb": None, "direct": True}
                    break
                p = pages.get(t)
                if not p: continue
                w = wd.get(p.get("qid"))
                if did in PEOPLE:
                    kind = is_person(did, w)
                    if not kind: continue  # a brand channel, a team, a different person or a word ("Rain", "Rosé")
                    born = w.get("youngest") if kind == "group" else w.get("born")
                    hit = dict(p)
                    if direct: hit.update(file=direct, thumb=None, via="titles.json")
                    elif not hit.get("file") and w.get("img"): hit.update(file=w["img"].replace(" ", "_"), thumb=None, via="P18")
                    break
                if did in CLUBS or (did in COMPANIES and w and w["venues"]):
                    vp = venue_pages.get((w or {}).get("venues", [None])[0] if w and w["venues"] else None)
                    hit = dict(p, file=None)
                    if vp and vp.get("file"): hit.update(file=vp["file"], thumb=vp["thumb"], via="ground: " + vp["title"])
                    elif did in CLUBS: hit["why"] = "no home ground with a free picture"
                    break
                if did in COMPANIES:
                    hit = dict(p)
                    if w and w.get("img"): hit.update(file=w["img"].replace(" ", "_"), thumb=None, via="P18")
                    break
                if w and "Q5" in w["p31"]: kind, born = "human", w.get("born")  # a person on a things card (a record holder)
                hit = p
                if p.get("file"): break
            entry = dict(hit or {"file": None}, deck=did, label=c["label"])
            old = found.get(cid)
            if old is not None and old.get("file") == entry.get("file"):
                if "rawOf" in old: entry["rawOf"] = old["rawOf"]
            elif old is not None or os.path.exists(os.path.join(CACHE, "raw", cid)):
                entry["rawOf"] = None  # a new picture, or a download of unknown origin: fetch it again
            if cid in over: entry["asked"] = over[cid]
            if kind: entry["kind"] = kind
            if born: entry["born"] = born
            if entry.get("file") and NOT_A_PHOTO.search(entry["file"]) and did not in OLD and not direct:
                entry["why"] = "the file name says it is not a photo: " + entry["file"]; entry["file"] = None
            elif entry.get("file") and entry.get("kind") and not direct and NOT_THEM.search(entry["file"].replace("_", " ")):
                entry["why"] = "the file name says it is not a photo of them: " + entry["file"]; entry["file"] = None
            found[cid] = entry
        files = sorted({found[c["id"]]["file"] for _, c in batch if found[c["id"]].get("file")})
        if files:
            cr = credits_for(files, THUMB)
            for _, c in batch:
                f = found[c["id"]].get("file")
                if not f: continue
                x = cr.get(f) or cr.get(f.replace("_", " "))
                found[c["id"]]["credit"] = x
                if x and not found[c["id"]].get("thumb"): found[c["id"]]["thumb"] = x.get("thumb")
                if x: x.pop("thumb", None)
        json.dump(found, open(path, "w"), indent=1)
        time.sleep(1)
    second_choice(found, only)
    json.dump(found, open(path, "w"), indent=1)
    have = sum(1 for v in found.values() if v.get("file"))
    print("found pictures for", have, "of", len(found))

def usable(v):
    """A found picture that may ship as far as its licence and the person's age go (the eye decides the rest)."""
    lic = (v.get("credit") or {}).get("licence") or ""
    if not v.get("file") or not lic or NOT_FREE.search(lic) or not FREE.match(lic): return False
    return adult(v) if (v.get("kind") or v["deck"] in PEOPLE) else True

def second_choice(found, only=None):
    """A person whose page photo can't ship (a licence we can't use, a photo from before they were 18 or not surely after,
    a file name that says statue) gets Wikidata's photo of them (P18) instead, when that one can."""
    todo = {cid: v for cid, v in found.items() if v.get("kind") and v.get("qid") and v.get("via") != "P18" and not v.get("tried18")
            and (not only or v["deck"] in only) and (not usable(v))}
    if not todo: return
    wd = wikidata([v["qid"] for v in todo.values()])
    alt = {cid: wd[v["qid"]]["img"].replace(" ", "_") for cid, v in todo.items()
           if wd.get(v["qid"]) and wd[v["qid"]].get("img") and wd[v["qid"]]["img"].replace(" ", "_") != v.get("file")
           and not NOT_A_PHOTO.search(wd[v["qid"]]["img"]) and not NOT_THEM.search(wd[v["qid"]]["img"].replace("_", " "))}
    cr = credits_for(sorted(set(alt.values())), THUMB)
    n = 0
    for cid, f in alt.items():
        x = cr.get(f) or cr.get(f.replace("_", " "))
        if not x: continue
        trial = dict(todo[cid], file=f, credit=dict(x))
        trial["credit"].pop("thumb", None)
        if usable(trial):
            trial.update(thumb=x.get("thumb"), via="P18", rawOf=None); trial.pop("why", None)
            found[cid] = trial; n += 1
    for cid in todo: found[cid]["tried18"] = 1
    print("second choice (Wikidata's photo):", n, "of", len(todo))

def load_faces():
    return load(os.path.join(CACHE, "faces.json"), {})

def faces(fresh=()):
    """Faces in the downloads of people's photos (tools/faces.swift, Apple's Vision framework, on this Mac); fresh: cards
    whose download was just replaced."""
    found = load(os.path.join(CACHE, "found.json"), {})
    path = os.path.join(CACHE, "faces.json")
    known = load_faces()
    exe = os.path.join(REPO, ".cache", "faces")
    if not os.path.exists(exe):
        subprocess.run(["swiftc", "-O", os.path.join(REPO, "tools", "faces.swift"), "-o", exe], check=True)
    todo = [cid for cid, v in found.items() if (v.get("kind") or v["deck"] in PEOPLE) and v.get("file")
            and os.path.exists(os.path.join(CACHE, "raw", cid)) and (cid not in known or known[cid].get("file") != v["file"] or cid in fresh)]
    if todo:
        r = subprocess.run([exe], input="\n".join(os.path.join(CACHE, "raw", c) for c in todo), capture_output=True, text=True)
        for line in r.stdout.splitlines():
            x = json.loads(line); cid = os.path.basename(x["path"])
            known[cid] = {"file": found[cid]["file"], "faces": x.get("faces", []), "size": [x.get("w"), x.get("h")]}
        json.dump(known, open(path, "w"))
    print("faces for", len(todo), "new photos;", len(known), "in all")
    return known

def crop_box(v, w, h, fc):
    """The square to keep. A tall picture keeps its top (towers); a person's photo keeps the face: the square starts about 5%
    from the top of a portrait, and moves to hold the face (Vision's box) with room above it for the hair."""
    s = min(w, h)
    x0, y0 = (w - s) // 2, 0 if h > w * 1.25 else (h - s) // 2
    if not (v.get("kind") or v["deck"] in PEOPLE): return x0, y0, s
    fs = [f for f in (fc or []) if f[2] * f[3] > 0.004 * w * h]  # faces in a crowd behind them don't count
    if h > w: y0 = min(int(0.05 * h), h - s)
    if fs:
        if v.get("kind") == "group":  # a band: all of them
            fx, fy = min(f[0] for f in fs), min(f[1] for f in fs)
            fw, fh = max(f[0] + f[2] for f in fs) - fx, max(f[1] + f[3] for f in fs) - fy
        else:
            fx, fy, fw, fh = max(fs, key=lambda f: f[2] * f[3])
        cx, cy = fx + fw / 2, fy + fh / 2
        if w > h: x0 = int(max(0, min(w - s, cx - s / 2)))
        elif h > w and (fy - 0.45 * fh < y0 or fy + fh * 1.25 > y0 + s):
            y0 = int(max(0, min(h - s, cy - 0.42 * s)))
    return x0, y0, s

def render(cid, v, fc=None):
    """The download -> pics/<deck>/<card>.webp: a square, SIZE px (never larger than the download's short side)."""
    from PIL import Image
    raw = os.path.join(CACHE, "raw", cid)
    im = Image.open(raw)
    if im.mode == "P" and "transparency" in im.info: im = im.convert("RGBA")
    im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
    if im.mode == "RGBA":  # a transparent drawing (a flag, a planet) sits on white
        bg = Image.new("RGB", im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    w, h = im.size
    x0, y0, s = crop_box(v, w, h, fc)
    t = min(SIZE, s)
    im = im.crop((x0, y0, x0 + s, y0 + s)).resize((t, t), Image.LANCZOS)
    out = os.path.join(OUT, v["deck"], cid + ".webp")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    for q in (QUALITY, 56, 50, 44, 38, 32, 26, 20):
        b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6)
        if b.tell() <= MAXBYTES: break
    open(out, "wb").write(b.getvalue())

def fetch():
    found = json.load(open(os.path.join(CACHE, "found.json")))
    redo, only = "--redo" in sys.argv, only_decks()
    got, fresh = 0, set()
    for cid, v in found.items():  # download what is new
        if not v.get("file") or (only and v["deck"] not in only): continue
        raw = os.path.join(CACHE, "raw", cid)
        if os.path.exists(raw) and v.get("rawOf", v["file"]) == v["file"]: continue
        if not v.get("thumb"): print("no thumbnail for", cid); continue
        os.makedirs(os.path.dirname(raw), exist_ok=True)
        try: open(raw, "wb").write(get(v["thumb"])); v["rawOf"] = v["file"]; got += 1; fresh.add(cid)
        except Exception as e: print("could not fetch", cid, e); continue
        time.sleep(0.3)
    if got: json.dump(found, open(os.path.join(CACHE, "found.json"), "w"), indent=1)
    fc = faces(fresh)
    skip = set(load(os.path.join(DATA, "rejected.json"), {})) | shared_files(found)
    cards = {c["id"] for d in load_decks().values() for c in d["cards"]}
    n = 0
    for cid, v in found.items():
        if not v.get("file") or (only and v["deck"] not in only) or cid in skip or cid not in cards: continue
        out = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(out) and not redo and cid not in fresh: continue  # --redo renders every picture again
        if not os.path.exists(os.path.join(CACHE, "raw", cid)) or v.get("rawOf", v["file"]) != v["file"]: continue
        try:
            render(cid, v, (fc.get(cid) or {}).get("faces")); n += 1
        except Exception as e:
            print("could not convert", cid, e)
    print("downloaded", got, "; wrote", n, "pictures")

def sheets():
    from PIL import Image, ImageDraw, ImageFont
    found = json.load(open(os.path.join(CACHE, "found.json")))
    os.makedirs(os.path.join(CACHE, "sheets"), exist_ok=True)
    try: font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 13)
    except Exception: font = ImageFont.load_default()
    by = {}
    since = float(arg("--since", 0))  # only pictures made after this time
    only = only_decks()
    rejected = load(os.path.join(DATA, "rejected.json"), {})
    fc = load_faces()
    shared = shared_files(found)
    for cid, v in found.items():
        if cid in rejected or cid in shared or (only and v["deck"] not in only): continue  # already turned down, or shared
        if (v.get("kind") or v["deck"] in PEOPLE) and not adult(v): continue  # never ships (credits); nothing to look at
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(p) and os.path.getmtime(p) > since: by.setdefault(v["deck"], []).append((cid, v, p))
    cols, tw = 6, 190
    ch = tw + 52
    for did, items in by.items():
        items.sort(key=lambda x: int(re.sub(r"\D", "", x[0].split("-")[-1]) or 0))
        for k in range(0, len(items), 30):
            part = items[k:k + 30]
            sheet = Image.new("RGB", (cols * (tw + 10), ((len(part) + cols - 1) // cols) * ch), (40, 40, 48))
            d = ImageDraw.Draw(sheet)
            for i, (cid, v, p) in enumerate(part):
                x, y = (i % cols) * (tw + 10), (i // cols) * ch
                sheet.paste(Image.open(p).convert("RGB").resize((tw, tw)), (x + 5, y + 3))
                nf = len([f for f in (fc.get(cid) or {}).get("faces", [])])
                d.text((x + 5, y + tw + 5), cid.split("-")[-1] + " " + v["label"][:24], fill=(255, 255, 255), font=font)
                d.text((x + 5, y + tw + 20), (v.get("via") or v.get("title") or "")[:27], fill=(170, 170, 190), font=font)
                d.text((x + 5, y + tw + 35), ("%df " % nf if nf else "") + (v.get("file") or "")[:24], fill=(150, 200, 150), font=font)
            sheet.save(os.path.join(CACHE, "sheets", "%s%s-%d.png" % ("new-" if since else "", did, k // 30 + 1)))
    print("sheets for", len(by), "categories:", ", ".join("%s %d" % (d, len(x)) for d, x in sorted(by.items())))

def shared_files(found):
    """Cards of one category whose pages share a picture ("Fridge" and "Home freezer"): a pair could show it twice."""
    seen = {}
    for cid, v in found.items():
        if v.get("file"): seen.setdefault((v["deck"], v["file"]), []).append(cid)
    return {c for ids in seen.values() if len(ids) > 1 for c in ids}

def credits():
    found = json.load(open(os.path.join(CACHE, "found.json")))
    rejected = load(os.path.join(DATA, "rejected.json"), {})
    out = {}
    # One picture on two cards of a category would show twice in a pair: neither card gets it.
    shared = shared_files(found)
    cards = {c["id"] for d in load_decks().values() for c in d["cards"]}
    why = {}
    for cid, v in sorted(found.items()):
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if not os.path.exists(p): continue
        c = v.get("credit") or {}
        lic = c.get("licence") or ""
        no = ("a card no category has now" if cid not in cards else "turned down by eye" if cid in rejected else "a picture two cards share" if cid in shared
              else "a licence we may not use" if not lic or NOT_FREE.search(lic) or not FREE.match(lic)  # never one we may not reuse commercially
              else "not surely an adult in the photo" if (v.get("kind") or v["deck"] in PEOPLE) and not adult(v)
              else "a person who is not the card" if v["deck"] in PEOPLE and not v.get("kind") else None)
        if no:
            why[no] = why.get(no, 0) + 1
            os.remove(p); continue
        out[cid] = {"file": v["file"], "author": c.get("author", "Unknown")[:120], "licence": lic, "licenceUrl": c.get("licenceUrl", ""),
                    "page": c.get("page") or ("https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(v["file"]))}
    os.makedirs(DATA, exist_ok=True)
    json.dump(out, open(os.path.join(DATA, "credits.json"), "w"), indent=1, ensure_ascii=False)
    print(len(out), "credited pictures; left out:", why)
    colours()

def colours():
    """Each shipped picture's average colour, the mean of the rendered square in sRGB: the box shows it until the picture
    arrives. One line per card."""
    from PIL import Image, ImageStat
    cr = json.load(open(os.path.join(DATA, "credits.json")))
    found = json.load(open(os.path.join(CACHE, "found.json")))
    out = {}
    for cid in sorted(cr):
        deck = (found.get(cid) or {}).get("deck") or cid.rsplit("-", 1)[0]
        p = os.path.join(OUT, deck, cid + ".webp")
        if not os.path.exists(p): continue
        m = ImageStat.Stat(Image.open(p).convert("RGB")).mean
        out[cid] = "#%02x%02x%02x" % tuple(int(round(x)) for x in m)
    with open(os.path.join(DATA, "colours.json"), "w") as f:
        f.write("{\n" + ",\n".join('"%s":"%s"' % (k, v) for k, v in out.items()) + "\n}\n")
    print(len(out), "colours")

def verify():
    cr = json.load(open(os.path.join(DATA, "credits.json")))
    files = sorted({v["file"] for v in cr.values()})
    now = credits_for(files)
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
    {"find": find, "fetch": fetch, "faces": faces, "sheets": sheets, "credits": credits, "colours": colours, "verify": verify}[sys.argv[1]]()
