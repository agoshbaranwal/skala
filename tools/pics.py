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
  Round 28 (more, turn, covers, coversheet): see "Round 28" further down. The usual round now:
      more [--weak] -> fetch -> sheets --since <t> --cols 8 --tile 150 -> look -> turn <card> "why" -> more (the next
      file) -> credits -> covers -> npm run build -> coversheet -> look -> verify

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
# His yes (4 Dec 2026): the UK Open Government Licence (OGL v1-v3, Commons "OGL 3"; commercial reuse with attribution),
# credited like CC BY (author, licence, link): David Attenborough's photo is one.
FREE = re.compile(r"^(Public domain|PD|CC0|CC BY(-SA)? [0-9.]+|CC BY-SA|CC BY|CC SA [0-9.]+|FAL|GODL-India|OGL( v?[123](\.0)?)?\b|Open Government Licence|Copyrighted free use|Attribution|No restrictions)", re.I)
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

_kind_dl = None
def is_person(v):
    """Round 30 after (4 Dec 2026): a picture is of a person (age test, face crop) when Wikidata found a human or a group
    for it, or when it sits in a people category, unless data/pics/kinds.json says the card is something else: a brand's
    or club's account among people (Nike a company, Real Madrid a club) has a stand-in photo (a ground, a building, a
    trophy) that needs no birth date. Before, any card in a people category got the age test and those never shipped."""
    global _kind_dl
    k = v.get("kind")
    if k: return k in ("human", "group", "person")
    if v["deck"] not in PEOPLE: return False
    if _kind_dl is None:
        kinds = load(CARD_KINDS, {})
        _kind_dl = {(d["id"], c["label"]): kinds[c["id"]] for d in load_decks().values() for c in d["cards"] if c["id"] in kinds}
    kk = _kind_dl.get((v["deck"], v.get("label")))
    return not kk or kk == "person"

def usable(v):
    """A found picture that may ship as far as its licence and the person's age go (the eye decides the rest)."""
    lic = (v.get("credit") or {}).get("licence") or ""
    if not v.get("file") or not lic or NOT_FREE.search(lic) or not FREE.match(lic): return False
    return adult(v) if is_person(v) else True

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
    todo = [cid for cid, v in found.items() if is_person(v) and v.get("file")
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
    if not is_person(v): return x0, y0, s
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
        if is_person(v) and not adult(v): continue  # never ships (credits); nothing to look at
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(p) and os.path.getmtime(p) > since: by.setdefault(v["deck"], []).append((cid, v, p))
    cols, tw = int(arg("--cols", 6)), int(arg("--tile", 190))  # Round 28: denser sheets (--cols 8 --tile 150) for big batches
    ch, per = tw + 52, cols * 5
    for did, items in by.items():
        items.sort(key=lambda x: int(re.sub(r"\D", "", x[0].split("-")[-1]) or 0))
        for k in range(0, len(items), per):
            part = items[k:k + per]
            sheet = Image.new("RGB", (cols * (tw + 10), ((len(part) + cols - 1) // cols) * ch), (40, 40, 48))
            d = ImageDraw.Draw(sheet)
            for i, (cid, v, p) in enumerate(part):
                x, y = (i % cols) * (tw + 10), (i // cols) * ch
                sheet.paste(Image.open(p).convert("RGB").resize((tw, tw)), (x + 5, y + 3))
                nf = len([f for f in (fc.get(cid) or {}).get("faces", [])])
                d.text((x + 5, y + tw + 5), cid.split("-")[-1] + " " + v["label"][:24], fill=(255, 255, 255), font=font)
                d.text((x + 5, y + tw + 20), (v.get("via") or v.get("title") or "")[:27], fill=(170, 170, 190), font=font)
                d.text((x + 5, y + tw + 35), ("%df " % nf if nf else "") + (v.get("file") or "")[:24], fill=(150, 200, 150), font=font)
            sheet.save(os.path.join(CACHE, "sheets", "%s%s-%d.png" % ("new-" if since else "", did, k // per + 1)))
    print("sheets for", len(by), "categories:", ", ".join("%s %d" % (d, len(x)) for d, x in sorted(by.items())))

_live = None
def live_cards():
    """Every card some category has now (retired ones too): a card a category dropped (an old id of a rebuilt deck)
    holds no picture and shares none (Round 28: sugar-v2's cards kept sugar-v3's pictures from showing)."""
    global _live
    if _live is None: _live = {c["id"] for d in load_decks().values() for c in d["cards"]}
    return _live

def shared_files(found):
    """Cards of one category whose pages share a picture ("Fridge" and "Home freezer"): a pair could show it twice."""
    seen, live = {}, live_cards()
    for cid, v in found.items():
        if v.get("file") and cid in live: seen.setdefault((v["deck"], v["file"]), []).append(cid)
    return {c for ids in seen.values() if len(ids) > 1 for c in ids}

def credits():
    found = json.load(open(os.path.join(CACHE, "found.json")))
    rejected = load(os.path.join(DATA, "rejected.json"), {})
    notfiles = load(os.path.join(DATA, "notfiles.json"), {})  # Round 28: files turned down by eye, whichever card had them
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
        no = ("a card no category has now" if cid not in cards else "turned down by eye" if cid in rejected or turned_down(notfiles, v["file"], cid) else "a picture two cards share" if cid in shared
              else "a licence we may not use" if not lic or NOT_FREE.search(lic) or not FREE.match(lic)  # never one we may not reuse commercially
              else "not surely an adult in the photo" if is_person(v) and not adult(v)
              else "a person who is not the card" if v["deck"] in PEOPLE and not v.get("kind") and is_person(v) else None)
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

# =====================================================================================================================
# Round 28 (26 Nov 2026), his words: "Whatever is fairly known has to have a decent photo/picture ... fill all up."
# research_notes/Round 28/pictures_plan.md: most gaps are lookup gaps, not licence gaps. `find` tries one or two files per
# card (the page image, Wikidata's P18), and when that one is a chart, a flag, a GFDL-only file or a logo the card stays
# empty. `more` looks wider, the same way every time:
#
#   python3 tools/pics.py more [--deck a,b] [--weak] [--redo]   cards with no picture that may ship (and with --weak, those
#                         whose picture is a flag, a drawing, a chart, a map or a title page) -> the best free photo from
#                         (1) Wikidata's own images of the thing (P18 and its other photo properties: night view, interior,
#                         panorama, winter view; never the logo P154, the flag P41, a map P242/P1943, a seal or a signature),
#                         (2) Wikipedia's page image, (3) the thing's Commons category (P373, one level of sub-categories for
#                         people), (4) Commons files tagged as showing it ("depicts", haswbstatement:P180=<QID>).
#                         Each file is scored (Commons Quality/Featured first, then size, a square-ish shape, its name naming
#                         the thing); a file that is not a photo (by name, by its Commons categories, by its pixels: a few
#                         flat colours), already on another card of the category, or turned down before
#                         (data/pics/notfiles.json) is never picked. The first candidates are downloaded and checked on this
#                         Mac (Apple's Vision): a person's photo needs one face big enough to tell them apart and no second
#                         face as big; a brand's or a product's photo may not show the brand's name (an endorsement).
#                         Then: fetch -> sheets -> the eye -> credits, as before.
#   python3 tools/pics.py covers [--deck a,b]   each shipped picture judged as a category cover -> data/pics/covers.json
#                         (scripts/build.mjs picks the cover from it, see there)
#   python3 tools/pics.py coversheet            after a build: every category's cover on one sheet, for the eye; a bad
#                         one is named by hand in covers.json "pick" (category -> tile)
#   python3 tools/pics.py turn <card> "why" [--hide] [--all] turns a card's current picture down by eye: the file goes on
#                         data/pics/notfiles.json (no search picks it again) and its rendered picture is removed; --hide
#                         also puts the card on data/pics/hidden.json (it ships no picture until a new one is accepted).
#                         A turn-down holds for that card only (a fort is wrong for an airport, right for a fort); --all
#                         makes it hold for every card (a night sky filed under the Matterhorn).
#
# Kinds of card (the stand-in a card's photo is of):
#   thing    the thing or place itself                            person  the person; a band, all of them (GROUPS)
#   club     the home ground (Wikidata P115)                       company a building or a product, never the logo or name
#   country  its best-known landmark or landscape (data/pics/landmarks.json, by Wikidata id), never a flag
#   book     a picture from inside the book (never the title page, which prints the year), else the author's photograph
#   final    the final's venue (Wikidata P276) or the final's own photo; never a scoreboard or a banner with the year
# =====================================================================================================================

NOTFILES = os.path.join(DATA, "notfiles.json")    # {"Commons file name": "why it was turned down (card)"}
LANDMARKS = os.path.join(DATA, "landmarks.json")  # {"Q142 France": "Eiffel Tower" | "File:..."}: a country's photo
COVERS = os.path.join(DATA, "covers.json")        # {"score": {card: 1..100}, "pick": {deck: card}}

# Round 28: the categories below get pictures too (each a stand-in; see "Kinds of card" above).
KIND_OF_DECK = {"olympics": "country", "worldcupgoals": "country", "kpopdebut": "person"}
# (Books and Champions League finals had kinds here, "book" and "final"; both categories were retired in Round 28, and a
# category of books never shows pictures: test/pics.test.mjs.)
PEOPLE.append("kpopdebut"); GROUPS.append("kpopdebut")  # the plan: K-pop debut's tiles ARE the acts
# Round 28's new categories (27 Nov 2026): the people ones show the person or the band; Big Mac prices a country's landmark;
# fast food chains a restaurant or the food (never the logo or the name); sugar, calories and caffeine the drink or the food
# itself, which for a drink sold in a can or a bottle is the can or the bottle (the packaging IS the thing people know).
KIND_OF_DECK["bigmac"] = "country"
for _d in ("spotifyfollowers", "spotifylisteners", "bandsformed", "starsborn", "oscarsfirst"): PEOPLE.append(_d)
for _d in ("spotifyfollowers", "spotifylisteners", "bandsformed"): GROUPS.append(_d)
COMPANIES.append("chains")
ALL[:] = DECKS + COMPANIES + CLUBS + PEOPLE
ALL.extend(d for d in KIND_OF_DECK if d not in ALL)
# Round 28's second wave (27 Nov 2026): the food, the dog and the moment itself; a brand's first product as it
# is sold; the footballer, the film star and the Grammy act as themselves. data/pics/titles.json names every file.
for _d in ("intlgoals", "filmdebut", "grammys"): PEOPLE.append(_d)
GROUPS.append("grammys")
COMPANIES.append("firstsale")
ALL.extend(d for d in ("protein", "firstsale", "intlgoals", "whenhappened", "dogs", "filmdebut", "grammys") if d not in ALL)
PEOPLE_MORE, GROUPS_MORE = PEOPLE, GROUPS
# A country, a dependent territory or a constituent country (Wikidata P31): it shows a landmark, never its flag.
COUNTRY_TYPES = {"Q6256", "Q3624078", "Q46395", "Q161243", "Q15634554", "Q3336843", "Q1763527", "Q15239622", "Q7275", "Q112099",
                 "Q185086", "Q26934845", "Q783733", "Q2577883", "Q1520223"}
# Wikidata's other photo properties of a thing: nighttime view, interior, panoramic view, winter view, aerial view.
MORE_IMAGES = ["P18", "P3451", "P5775", "P4291", "P5252", "P8592"]
# Never a photo of the thing, whatever the file is called: logo, flag, coat of arms, seal, locator and location maps,
# a plan, a route map, a signature, a grave, a chemical structure, an icon (their files are kept out of every pick).
NEVER_PROPS = ["P154", "P41", "P94", "P158", "P242", "P1943", "P3311", "P15", "P109", "P1442", "P117", "P2910", "P8224", "P948", "P2716"]
# A file whose name says it is not a photograph of the thing: a drawing, a chart, a map, a flag, a title page, a logo...
# (matched on the name with its underscores as spaces, so that \b sees the words; see photo_name_says_not)
NOT_PHOTO_NAME = re.compile(r"logo|wordmark|\bcrest\b|emblem|\bbadges?\b|coat of arms|signature|autograph|\bicons?\b|"
                            r"\bflags?\b|\bmaps?\b|locator|\bchart\b|diagram|infographic|\bgraph\b|\bplan\b|schema|"
                            r"blueprint|K[öo]hler|Medizinal|botanical|illustration|engraving|lithograph|woodcut|etching|"
                            r"\bdrawing\b|sketch|painting|watercolou?r|cartoon|caricature|\bcomic|title ?page|frontispiece|"
                            r"\bcover\b|poster|banner|screenshot|screen ?shot|collage|montage|\bmosaic of\b|\bstamps?\b|"
                            r"banknote|demograph|statistic|census|histogram|population (pyramid|density|growth)|\bplot\b|\bcoins?\b|\brender(ing)?\b|\bcgi\b|3d ?model|mock-?up|"
                            r"\.svg$|\.gif$|\.tiff?$|\.pdf$|\.djvu$|\.webm$|\.ogv$|\.stl$|\.xcf$", re.I)

def photo_name_says_not(f, label=""):
    """The word in a file's name that says it is not a photograph, unless the card is that thing (a coin, a stamp)."""
    m = NOT_PHOTO_NAME.search((f or "").replace("_", " "))
    if not m: return None
    w = m.group(0).lower().strip(" .")
    return None if w and w.rstrip("s") in (label or "").lower() else w

# ...and on a card whose number is a size (area, an island, a state), never a view that shows the shape: a satellite or
# an aerial picture, an orthographic globe.
SHAPE_NAME = re.compile(r"satellite|sat[eé]lit|aerial|from[ _-]space|orbit|\bISS\b|landsat|sentinel|modis|terra[ _-]?metrics|"
                        r"orthographic|globe|relief|topograph|\bDEM\b|\bNASA\b", re.I)
SHAPE_DECKS = {"area", "islands", "islandsid", "statesin"}
COUNTRY_DECKS = {"population", "area", "islands"}  # decks whose tiles may be countries (their source may be "Demographics of...")
# ...or whose Commons categories say so (extmetadata "Categories").
NOT_PHOTO_CATS = re.compile(r"(^|\|)(flags?\b|[^|]*\bflags of\b|[^|]*\bmaps? of\b|[^|]*locator maps|[^|]*location maps|[^|]*\bcharts?\b|"
                            r"[^|]*diagrams|[^|]*botanical illustrations|[^|]*title pages|[^|]*frontispieces|[^|]*logos\b|"
                            r"[^|]*coats of arms|[^|]*book covers|[^|]*album covers|[^|]*posters\b|[^|]*screenshots|"
                            r"[^|]*engravings|[^|]*lithographs|[^|]*woodcuts|[^|]*drawings\b|[^|]*paintings\b|[^|]*illustrations\b|"
                            r"[^|]*satellite (pictures|images)|[^|]*infographics|[^|]*signatures|[^|]*renders\b|[^|]*3D models|"
                            r"[^|]*stamps of|[^|]*banknotes|[^|]*coins of|[^|]*SVG\b)", re.I)
# On a book's card a drawing from inside the book is the picture (Tenniel's Alice, Paget's Holmes, Doré's Quixote).
BOOK_PICTURE = re.compile(r"illustrat|plate|chapter|\bfig|tenniel|paget|dor[ée]|cruikshank|phiz|rackham|shepard|drawn|"
                          r"engraving|woodcut|scene", re.I)
# A person's photo with others in it, or not of them: the file name says so.
NOT_ALONE = re.compile(r"\b(and|with|vs\.?|versus|team|squad|fans?|crowd|press[ _-]conference|trophy|celebrat\w*|"
                       r"family|wedding|group|signing|autographs?|meets?)\b", re.I)
# ...and the words other languages and Commons use for a statue, a bust or a painted portrait
NOT_THEM_MORE = re.compile(r"\b(buste?|büste|standbeeld|denkmal|monument|estatua|statua|portrait of|painting|gemälde|"
                           r"madonna|oil on canvas|self-portrait|selbstbildnis)\b", re.I)
# ...or that makes them look like they endorse something: an advert, a campaign, a brand's launch or photo call.
ADVERT = re.compile(r"advert|commercial|campaign|endorse|ambassador|photo ?call|launch|promotion|\bpromo\b|sponsor|"
                    r"\b(adidas|nike|puma|reebok|chanel|dior|gucci|louis vuitton|prada|cartier|bvlgari|lg|samsung|pepsi|coca|"
                    r"estée lauder|estee lauder|l'or[ée]al|lancôme|tiffany|calvin klein|celine|fendi|burberry|givenchy|hyundai|kia|"
                    r"oppo|vivo|xiaomi|thinq|lotte|cj|innisfree|sulwhasoo)\b", re.I)
META = "Artist|LicenseShortName|LicenseUrl|Restrictions|DateTimeOriginal|ImageDescription|Categories|Assessments"

CARD_KINDS = os.path.join(DATA, "kinds.json")  # Round 28: {card: kind} for a card unlike its category (a brand's account
                                               # among people: Nike a company, Real Madrid a club, the World Cup a thing)
_card_kinds = None
def round28_kind(did, cid=None):
    global _card_kinds
    if _card_kinds is None: _card_kinds = load(CARD_KINDS, {})
    if cid and cid in _card_kinds: return _card_kinds[cid]
    if did in KIND_OF_DECK: return KIND_OF_DECK[did]
    if did in PEOPLE_MORE: return "person"
    if did in CLUBS: return "club"
    if did in COMPANIES: return "company"
    return "thing"

def wd_entities(qids):
    """qid -> the item (claims, enwiki and commonswiki sitelinks, English label), 50 a request."""
    qids = sorted({q for q in qids if q and re.match(r"Q\d+$", q)})
    out = {}
    for k in range(0, len(qids), 50):
        r = api("www.wikidata.org", {"action": "wbgetentities", "ids": "|".join(qids[k:k + 50]), "props": "claims|sitelinks|labels",
                                    "languages": "en", "sitefilter": "enwiki|commonswiki"})
        for q, e in (r.get("entities") or {}).items():
            if "missing" not in e: out[q] = e
        time.sleep(0.3)
    return out

def claims(e, p, current=False):
    """The values of a Wikidata property, preferred first, never deprecated ones (current: none with an end time)."""
    out = []
    sts = (e or {}).get("claims", {}).get(p, [])
    for st in sorted(sts, key=lambda s: {"preferred": 0, "normal": 1}.get(s.get("rank"), 2)):
        if st.get("rank") == "deprecated": continue
        if current and "P582" in (st.get("qualifiers") or {}): continue
        dv = (st.get("mainsnak") or {}).get("datavalue")
        if not dv: continue
        v = dv["value"]
        if isinstance(v, dict): v = v.get("id") or v.get("time") or v.get("text")
        if v and v not in out: out.append(v)
    return out

def commons_cat(e):
    """The thing's Commons category: Wikidata's P373, else its Commons sitelink when that is a category."""
    c = claims(e, "P373")
    if c: return c[0]
    s = ((e or {}).get("sitelinks") or {}).get("commonswiki", {}).get("title", "")
    return s[9:] if s.startswith("Category:") else None

def file_info(pages):
    """Commons API pages (with imageinfo) -> candidate files: name, size, thumb, licence, credit, categories, assessments."""
    out = []
    for p in pages or []:
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii.get("url"): continue
        m = ii.get("extmetadata") or {}
        val = lambda k: strip((m.get(k) or {}).get("value", ""))
        name = p["title"][5:].replace(" ", "_")
        c = {"author": val("Artist") or "Unknown", "licence": val("LicenseShortName"), "licenceUrl": val("LicenseUrl"),
             "page": ii.get("descriptionurl", ""), "restrictions": val("Restrictions")}
        if val("DateTimeOriginal"): c["taken"] = val("DateTimeOriginal")[:60]
        if val("ImageDescription"): c["about"] = val("ImageDescription")[:200]
        out.append({"file": name, "w": ii.get("width") or 0, "h": ii.get("height") or 0, "mime": ii.get("mime", ""),
                    "thumb": ii.get("thumburl"), "credit": c, "cats": (m.get("Categories") or {}).get("value", ""),
                    "assess": (m.get("Assessments") or {}).get("value", "")})
    return out

def commons_query(params):
    p = dict(params, action="query", prop="imageinfo", iiprop="url|size|mime|extmetadata", iiurlwidth=str(THUMB), iiextmetadatafilter=META)
    try: r = api("commons.wikimedia.org", p)
    except Exception as e: print("  commons:", e); return []
    return file_info((r.get("query") or {}).get("pages"))

def files_named(names):
    names = [n for n in dict.fromkeys(names) if n]
    out = []
    for k in range(0, len(names), 40):
        out += commons_query({"titles": "|".join("File:" + n.replace("_", " ") for n in names[k:k + 40])})
    return out

def files_in_category(cat, limit=60):
    return commons_query({"generator": "categorymembers", "gcmtitle": "Category:" + cat, "gcmtype": "file", "gcmlimit": str(limit)})

def subcategories(cat, limit=30):
    try:
        r = api("commons.wikimedia.org", {"action": "query", "list": "categorymembers", "cmtitle": "Category:" + cat, "cmtype": "subcat", "cmlimit": str(limit)})
    except Exception: return []
    return [m["title"][9:] for m in (r.get("query") or {}).get("categorymembers", [])]

def files_depicting(qid, limit=40):
    """Commons files whose structured data says they show this item (P180), photographs only."""
    return commons_query({"generator": "search", "gsrsearch": "haswbstatement:P180=%s filetype:bitmap" % qid, "gsrnamespace": "6", "gsrlimit": str(limit)})

def words(s):
    return {w for w in re.findall(r"[a-z0-9]{3,}", re.sub(r"[_\-().,]", " ", (s or "").lower())) if w not in {"the", "and", "with", "from", "for"}}

def not_a_photo(c, did, kind, label=""):
    """Why a candidate file can't be the picture (None when it may): its licence, its kind of file, its name, its categories."""
    f, lic = c["file"], c["credit"].get("licence") or ""
    if not lic or NOT_FREE.search(lic) or not FREE.match(lic): return "licence " + (lic or "unknown")
    if not re.match(r"image/(jpeg|png|webp)", c.get("mime") or "image/jpeg"): return "not a photo file"
    book_pic = kind == "book" and BOOK_PICTURE.search(f) and not re.search(r"title|cover|frontis", f, re.I)
    if photo_name_says_not(f, label) and not book_pic: return "name: not a photo (%s)" % photo_name_says_not(f, label)
    if c.get("cats") and NOT_PHOTO_CATS.search(c["cats"]) and not book_pic: return "Commons category: not a photo"
    if did in SHAPE_DECKS and (SHAPE_NAME.search(f.replace("_", " ")) or SHAPE_NAME.search(c.get("cats") or "")): return "shows the shape (a hint)"
    if kind in ("person",) and (NOT_THEM.search(f.replace("_", " ")) or NOT_THEM_MORE.search(f.replace("_", " "))): return "not them (a statue, a stamp...)"
    if kind in ("person",) and (ADVERT.search(f.replace("_", " ")) or ADVERT.search((c["credit"].get("about") or "")[:200])):
        return "an advert or a brand's event (it could look like an endorsement)"
    if re.search(r"trademark", c["credit"].get("restrictions") or "", re.I) and kind in ("company", "thing"): return "trademarked (a logo)"
    w, h = c.get("w") or 0, c.get("h") or 0
    if w and h and min(w, h) < 300: return "too small"
    if w and h and max(w, h) / max(1, min(w, h)) > 2.4: return "too wide to crop"
    return None

def score(c, label, kind, src):
    """Higher is better: Commons Quality/Featured, the source (Wikidata's own image, the page image), a size good for
    320 px and a cover, a square-ish shape, a name that names the thing; a person's cropped portrait first."""
    f = c["file"]
    s = {"P18": 3.0, "page": 2.5, "landmark": 5.0, "cat": 1.0, "sub": 0.6, "depicts": 0.8, "titles": 5.0}.get(src, 0.5)
    a = (c.get("assess") or "").lower()
    if "featured" in a or "poty" in a: s += 3
    elif "quality" in a: s += 2
    elif "valued" in a: s += 1
    w, h = c.get("w") or 0, c.get("h") or 0
    if w and h:
        s += min(min(w, h), 2400) / 1200.0
        r = max(w, h) / min(w, h)
        s -= 0 if r <= 1.6 else (r - 1.6) * 1.5
    if f.lower().endswith(".png"): s -= 1.5
    lw = words(label)
    if lw and lw & words(f): s += 1.0
    if kind == "person":
        if "crop" in f.lower(): s += 1.5
        if h and w and h >= w: s += 0.8
        if NOT_ALONE.search(f.replace("_", " ")): s -= 2.0
    return s

_VISION = r'''
// Written by tools/pics.py (Round 28): faces, text and the eye-catching region of each picture, with Apple's Vision on this
// Mac (nothing leaves the computer). Image paths on stdin, one JSON line each: {"path","w","h","faces":[[x,y,w,h]...],
// "text":[[string, confidence, [x,y,w,h]]...], "salient":[[x,y,w,h,confidence]...]} in pixels, origin top-left.
import Foundation
import Vision
import ImageIO
while let line = readLine() {
    let path = line.trimmingCharacters(in: .whitespaces)
    if path.isEmpty { continue }
    var out: [String: Any] = ["path": path]
    if let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil), let img = CGImageSourceCreateImageAtIndex(src, 0, nil) {
        let w = Double(img.width), h = Double(img.height)
        out["w"] = w; out["h"] = h
        func box(_ b: CGRect) -> [Double] { return [b.origin.x * w, (1 - b.origin.y - b.size.height) * h, b.size.width * w, b.size.height * h].map { ($0 * 10).rounded() / 10 } }
        let faces = VNDetectFaceRectanglesRequest()
        let text = VNRecognizeTextRequest()
        text.recognitionLevel = .accurate
        text.usesLanguageCorrection = false
        let sal = VNGenerateAttentionBasedSaliencyImageRequest()
        let handler = VNImageRequestHandler(cgImage: img, options: [:])
        try? handler.perform([faces, text, sal])
        out["faces"] = (faces.results ?? []).map { box($0.boundingBox) }
        var t: [[Any]] = []
        for o in text.results ?? [] { if let c = o.topCandidates(1).first { t.append([c.string, Double(c.confidence), box(o.boundingBox)]) } }
        out["text"] = t
        var s: [[Double]] = []
        if let r = sal.results?.first { for o in r.salientObjects ?? [] { s.append(box(o.boundingBox) + [Double(o.confidence)]) } }
        out["salient"] = s
    } else { out["error"] = "unreadable" }
    if let data = try? JSONSerialization.data(withJSONObject: out), let s = String(data: data, encoding: .utf8) { print(s); fflush(stdout) }
}
'''

def vision(paths):
    """path -> {faces, text, salient, w, h} (the Swift program above, compiled once into .cache/vision)."""
    exe, src = os.path.join(REPO, ".cache", "vision"), os.path.join(REPO, ".cache", "vision.swift")
    if not os.path.exists(exe) or not os.path.exists(src) or open(src).read() != _VISION:
        os.makedirs(os.path.dirname(exe), exist_ok=True)
        open(src, "w").write(_VISION)
        subprocess.run(["swiftc", "-O", src, "-o", exe], check=True, capture_output=True)
    paths = [p for p in paths if p and os.path.exists(p)]
    if not paths: return {}
    r = subprocess.run([exe], input="\n".join(paths), capture_output=True, text=True)
    out = {}
    for line in r.stdout.splitlines():
        try: x = json.loads(line); out[x["path"]] = x
        except Exception: pass
    return out

def flatness(path):
    """The share of a picture's pixels in its four commonest colours (coarse): a flag, a chart or a logo is ~1, a photo
    seldom above 0.6. A product on a white background can be high too, so it is a check on graphics, not a verdict."""
    from PIL import Image
    import numpy as np
    a = np.asarray(Image.open(path).convert("RGB").resize((96, 96))) // 24
    codes = (a[..., 0].astype(int) * 144 + a[..., 1].astype(int) * 12 + a[..., 2].astype(int)).ravel()
    top = np.sort(np.bincount(codes))[::-1]
    return float(top[:4].sum()) / codes.size

def sharpness(path, size=320):
    """The variance of the Laplacian on the centre square at 320 px: a blurred or upscaled picture scores low."""
    from PIL import Image, ImageFilter
    import numpy as np
    im = Image.open(path).convert("L")
    w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((size, size))
    k = ImageFilter.Kernel((3, 3), [0, 1, 0, 1, -4, 1, 0, 1, 0], scale=1, offset=128)
    return float(np.asarray(im.filter(k), dtype=float).var())

def check_download(path, kind, label, did, group=False):
    """A downloaded candidate, checked on this Mac before it is kept: None when it passes, else why not."""
    fl = flatness(path)
    if fl > 0.97 or (path.endswith(".png") and fl > 0.9): return "flat colours: a graphic, not a photo (%.2f)" % fl
    v = vision([path]).get(path) or {}
    w, h = v.get("w") or 1, v.get("h") or 1
    sq = min(w, h) ** 2
    if kind == "person":
        fs = sorted((f[2] * f[3] for f in v.get("faces") or []), reverse=True)
        if not fs: return "no face found"
        if group:  # a band: at least two of them, faces big enough to see
            if len(fs) < 2: return "one face: a member, not the band"
            if fs[1] / sq < 0.004: return "the faces are too small"
        else:
            if fs[0] / sq < 0.02: return "the face is too small (%.3f of the square)" % (fs[0] / sq)
            if len(fs) > 1 and fs[1] > 0.45 * fs[0]: return "another face as big"
    tx = [t for t in v.get("text") or [] if t[1] >= 0.5 and len(re.sub(r"\W", "", t[0])) >= 3]
    # Round 27 turned a brand's tile down when its name showed (an endorsement); Round 28 (his "fill all up"): a brand's
    # own product or shop with its name on IS the brand, and a product's packaging is the product. A bare sign is still
    # "mostly text" (below), and the eye looks at every pick.
    area = sum(t[2][2] * t[2][3] for t in tx) / (w * h)
    if kind == "person" and area > 0.05: return "text all over it (a sponsor's board?)"
    if did == "carbike" and area > 0.04: return "a sign or packaging, not the thing"
    if area > 0.12: return "mostly text"
    return None

def load_notfiles():
    return load(NOTFILES, {})

def save_json(path, obj):
    with open(path, "w") as f: json.dump(obj, f, indent=1, ensure_ascii=False); f.write("\n")

def turned_down(nf, f, cid):
    """Was this file turned down for this card? A turn-down names its cards ("why (card-1, card-2)"): the eye judged the
    file on that card (a fort is the wrong thing for an airport, not for a fort), so it holds for those cards only. A turn-down
    naming "all" holds everywhere (a logo, a flag)."""
    why = nf.get(f)
    if not why: return False
    m = re.search(r"\(([^()]*)\)\s*$", why)
    cards = [x.strip() for x in m.group(1).split(",")] if m else ["all"]
    return "all" in cards or cid in cards

def add_turn_down(nf, f, why, cid):
    old = nf.get(f)
    if old and turned_down(nf, f, cid): return
    if old:
        m = re.search(r"\(([^()]*)\)\s*$", old)
        nf[f] = old[:m.start()].rstrip() + " (%s, %s)" % (m.group(1), cid) if m else old
    else: nf[f] = "%s (%s)" % (why, cid)

def migrate_rejected(found):
    """rejected.json turned down a card's file of the time: that file goes on notfiles.json, so a new search may find the
    card another picture (and then the card leaves rejected.json)."""
    rej, nf = load(os.path.join(DATA, "rejected.json"), {}), load_notfiles()
    n = 0
    for cid, why in rej.items():
        f = (found.get(cid) or {}).get("file")
        if f and not turned_down(nf, f, cid): add_turn_down(nf, f, why, cid); n += 1
    if n: save_json(NOTFILES, nf)
    return nf

def weak_file(f, label=""):
    """A shipped picture that is not a photograph of the thing (a flag, a drawing, a chart, a map, a title page...)."""
    return bool(f and photo_name_says_not(f, label))

def needs_more(cid, v, cr, hidden, nf, weak):
    """Does this card want a (better) picture? It has none that ships, or (with --weak) a weak one."""
    if cid in hidden and not hidden[cid].startswith("turned down by eye"): return False  # someone asked for it gone
    shipped = cid in cr and cid not in hidden
    if not shipped: return True
    f = cr[cid]["file"]
    return turned_down(nf, f, cid) or (weak and weak_file(f, v.get("label") or ""))

def more():
    """Round 28: a wider, repeatable search for every card that has no picture that may ship (see the notes above)."""
    found = load(os.path.join(CACHE, "found.json"), {})
    over = load(os.path.join(DATA, "titles.json"), {})
    marks = {k.split()[0]: v for k, v in load(LANDMARKS, {}).items()}
    cr = load(os.path.join(DATA, "credits.json"), {})
    hidden = load(os.path.join(DATA, "hidden.json"), {})
    rejected = load(os.path.join(DATA, "rejected.json"), {})
    nf = migrate_rejected(found)
    only, weak, redo = only_decks(), "--weak" in sys.argv, "--redo" in sys.argv
    limit = int(arg("--limit", 0))
    idx = json.load(open(os.path.join(REPO, "decks", "index.json")))
    decks = {d["id"]: json.load(open(os.path.join(REPO, "decks", d["file"]))) for d in idx["decks"]
             if (only is None and (d["id"] in ALL or d["id"] in KIND_OF_DECK)) or (only and d["id"] in only)}
    todo = []
    for did, d in decks.items():
        for c in d["cards"]:
            cid = c["id"]
            if cid in over and over[cid] is None: continue  # a subscription, a fee, a stamp: nothing to photograph
            v = found.get(cid) or {}
            same = v.get("tried28") == (over.get(cid) or "")  # titles.json names the same page as last time
            if not redo and same:
                if v.get("via28") and v.get("file") and not turned_down(nf, v["file"], cid): continue  # a new pick waiting for the eye
                if "tried28" in v and not v.get("via28"): continue  # looked, found none
            if needs_more(cid, v, cr, hidden, nf, weak) or cid in rejected: todo.append((did, c))
    if limit: todo = todo[:limit]
    print(len(todo), "cards to look for")
    # 1. Who or what each card is: titles.json, else the card's own pages, the one that names the label first ("Jordan" ->
    # Jordan River, "Malta" -> Malta International Airport); a source that doesn't name it (a fact about something else)
    # comes after the label
    titles = {}
    for did, c in todo:
        cid, kind = c["id"], round28_kind(did, c["id"])
        o = over.get(c["id"])
        # a file named for a person's card: their own page still says who they are and when born (the age check)
        if o and o.startswith("File:"): titles[cid] = [o] + ([c["label"]] if kind in ("person",) else []); continue
        ts = [o] if o else []
        if kind == "country": ts.append(c["label"])  # the country itself ("France", not "France at the Olympics")
        if kind == "final": ts.append(title_of_source(c.get("source")))  # titles.json (a stadium) first, else the final
        srcs = [x for x in (title_of_source(c.get("source")), title_of_source(c.get("factSource"))) if x and not x.lower().startswith("list of")]
        lw = words(re.sub(r" to .*$", "", c["label"]) if did == "transfers" else c["label"])
        ts += [x for x in srcs if words(x) & lw] + [c["label"]] + [x for x in srcs if not words(x) & lw]
        ts += candidates(did, c, {})
        if kind == "person" and did in ("kpopdebut",): ts.append(title_of_source(c.get("source")))
        titles[cid] = [t for t in dict.fromkeys(ts) if t]
    pages = page_images(sorted({t for ts in titles.values() for t in ts if not t.startswith("File:")}), THUMB)
    qids = {p["qid"] for p in pages.values() if p.get("qid")}
    ents = wd_entities(qids)
    # A card's subject: the first of its pages that is the right kind of thing
    subject = {}
    for did, c in todo:
        cid, kind = c["id"], round28_kind(did, c["id"])
        lp = pages.get(c["label"]) or {}
        if (kind == "country" or did in COUNTRY_DECKS) and not over.get(cid) and lp.get("qid") in marks:  # a country's card shows its landmark, whatever
            e = ents.get(lp["qid"])                                            # its source is ("Demographics of Iceland")
            subject[cid] = dict(lp, entity=e, p31=set(claims(e, "P31")) | {"Q6256"}); continue
        for t in titles[cid]:
            if t.startswith("File:"):
                subject[cid] = {"file": t[5:].replace(" ", "_"), "title": t}
                lp = pages.get(c["label"]) or {}
                if kind == "person" and lp.get("qid"): subject[cid]["who"] = ents.get(lp["qid"])  # for the age check
                break
            p = pages.get(t)
            if not p or not p.get("qid"): continue
            e = ents.get(p["qid"])
            p31 = set(claims(e, "P31"))
            if kind == "person":
                w = {"p31": p31, "p106": set(claims(e, "P106")), "p641": set(claims(e, "P641"))}
                if not ("Q5" in p31 and (did not in SPORT or w["p106"] & SPORT[did][0] or w["p641"] & SPORT[did][1])) and not (did in GROUPS_MORE and p31 & GROUP_TYPES):
                    continue
            subject[cid] = dict(p, entity=e, p31=p31)
            break
    # 2. Stand-ins: a country's landmark, a club's ground, a company's product, a book's author, a final's venue
    more_q = set()
    for did, c in todo:
        s = subject.get(c["id"])
        if s and s.get("who") and did in GROUPS_MORE:  # a band's file named by hand: its members, for the age check
            more_q.update(claims(s["who"], "P527"))
        if not s or "entity" not in s: continue
        kind, e = round28_kind(did, c["id"]), s["entity"]
        if (kind == "country" or s["p31"] & COUNTRY_TYPES) and s["qid"] in marks: s["landmark"] = marks[s["qid"]]
        if kind == "club": more_q.update(claims(e, "P115", current=True)[:1])
        if kind == "company": more_q.update(claims(e, "P1056")[:6])
        if kind == "book": more_q.update(claims(e, "P50")[:1])
        if kind == "final": more_q.update(claims(e, "P276")[:1])
        if did in GROUPS_MORE and s["p31"] & GROUP_TYPES: more_q.update(claims(e, "P527"))
    mark_titles = sorted({m for s in subject.values() for m in [s.get("landmark")] if m and not m.startswith("File:")})
    mark_pages = page_images(mark_titles, THUMB) if mark_titles else {}
    more_q.update(p["qid"] for p in mark_pages.values() if p.get("qid"))
    ents.update(wd_entities(more_q - set(ents)))
    def own_products(e, label):
        """A company's products (Wikidata P1056) that are its own (made by it, P176, or its brand, P1716, or named for it:
        Parle-G for Parle), never a kind of product (a bank's "credit card" found Credit Suisse)."""
        lw = {w for w in words(label) if len(w) >= 4}
        out = []
        for q in claims(e, "P1056")[:6]:
            p = ents.get(q)
            if not p: continue
            pl = words(((p.get("labels") or {}).get("en") or {}).get("value", ""))
            if e.get("id") in set(claims(p, "P176")) | set(claims(p, "P1716")) or lw & pl: out.append(q)
        return out[:3]
    used = {}  # deck -> files its other cards show (no picture twice in a category)
    for cid, v in found.items():
        if v.get("file") and (cid in cr or v.get("via28")) and cid in live_cards(): used.setdefault(v["deck"], {})[v["file"]] = cid
    # 3. Candidates per card, scored, then the best few downloaded and checked
    raw_dir = os.path.join(CACHE, "raw"); os.makedirs(raw_dir, exist_ok=True)
    vision([])  # compiled once, before the threads
    n_new, n_none = 0, 0
    from concurrent.futures import ThreadPoolExecutor
    def gather(item):
        did, c = item
        cid, kind = c["id"], round28_kind(did, c["id"])
        s = subject.get(cid)
        if not s: return item, [], None
        pool = []  # (src, [names]) or (src, [infos])
        if "file" in s and "entity" not in s: return item, [("titles", files_named([s["file"]]))], (s if s.get("who") else None)
        e = s["entity"]
        if s.get("landmark"):
            m = s["landmark"]
            if m.startswith("File:"): pool.append(("titles", files_named([m[5:]])))
            else:
                mp = mark_pages.get(m) or {}
                me = ents.get(mp.get("qid"))
                pool.append(("landmark", files_named(([mp["file"]] if mp.get("file") else []) + [x for p in MORE_IMAGES[:5] for x in claims(me, p)][:4])))
                if commons_cat(me): pool.append(("cat", files_in_category(commons_cat(me), 40)))
            return item, pool, s
        targets = [e]
        if kind == "club": targets = [ents.get(q) for q in claims(e, "P115", current=True)[:1]]
        if kind == "final": targets = [ents.get(q) for q in claims(e, "P276")[:1]] + [e]
        if kind == "company": targets = [e] + [ents.get(q) for q in own_products(e, c["label"])]
        for t in [t for t in targets if t]:
            props = ["P18"] if kind == "person" else MORE_IMAGES
            own = [x for p in props for x in claims(t, p)]
            if t is e and s.get("file"): own = [s["file"]] + own
            if own: pool.append(("P18", files_named(own[:6])))
            # a company's own Commons category holds its events, staff, adverts and shop signs: until Round 28 only its products'
            # were searched. Round 28 (his "fill all up"): a brand's own product or shop with its name on IS the brand, so its
            # own category is searched too; its files must still name it (below) and every pick is looked at on a sheet.
            cat = commons_cat(t)
            if cat:
                fs = files_in_category(cat, 80 if kind == "person" else 50)
                pool.append(("cat", fs))
                if kind in ("person", "book") or len(fs) < 8:
                    subs = sorted(subcategories(cat), key=lambda x: (not re.search(r"portrait|20[12]\d|cropped", x, re.I), x), reverse=False)
                    for sc in subs[:4]: pool.append(("sub", files_in_category(sc, 30)))
            pool.append(("depicts", files_depicting(t["id"], 30)))  # a company "depicted" is often its logo, staff or adverts: the eye decides (Round 28)
        if kind == "book":
            for q in claims(e, "P50")[:1]:
                a = ents.get(q)
                if a: pool.append(("author", files_named(claims(a, "P18")[:3])))
        return item, pool, s
    import threading
    lock = threading.Lock()
    nf = load_notfiles()
    def reserve(did, f, cid):
        """No picture twice in a category: a file is held for the card that tries it first."""
        with lock:
            if used.setdefault(did, {}).get(f, cid) != cid: return False
            used[did][f] = cid; return True
    def release(did, f, cid):
        with lock:
            if used.get(did, {}).get(f) == cid: used[did].pop(f)
    def pick(result):
        (did, c), pool, s = result
        cid, kind = c["id"], round28_kind(did, c["id"])
        label = (s or {}).get("landmark") or c["label"]
        # a person's file from their category or a search must name them (a category holds family and team-mates too:
        # Phil Knight's held his son's photo)
        name = words(re.sub(r" to .*$", "", c["label"]) if did == "transfers" else c["label"])
        generic = {"group", "company", "bank", "india", "indian", "national", "international", "limited", "corporation", "university",
                   "royal", "museum", "foods", "motors", "brands", "house", "store", "stores", "coffee", "the"}
        brand = {w for w in name if len(w) >= 4 and w not in generic}
        e0 = (s or {}).get("entity")
        prods = {w for q in (own_products(e0, c["label"]) if e0 else []) for w in words(((ents.get(q) or {}).get("labels", {}).get("en") or {}).get("value", ""))
                 if len(w) >= 4 and w not in generic}
        seen, cands, log = set(), [], []
        for src, infos in pool:
            for x in infos:
                if x["file"] in seen: continue
                seen.add(x["file"])
                k = "person" if (src == "author" or kind == "person") else kind
                # a file named by hand (titles.json "File:...") was chosen by eye: the name filters don't apply to it
                if (src != "titles" and not_a_photo(x, did, k, c["label"])) or turned_down(nf, x["file"], cid): continue
                if k == "person" and src in ("cat", "sub", "depicts") and name and not name <= words(x["file"] + " " + (x["credit"].get("about") or "")): continue
                # ...and a company's file from a category or a search must name the company or its product (a category
                # of a company holds its events, its staff, its adverts; a search turned up smog for The New York Times)
                if k == "company" and src in ("cat", "sub", "depicts") and not (brand | prods) & words(x["file"] + " " + (x["credit"].get("about") or "")): continue
                cands.append((score(x, label, k, "P18" if src == "author" else src), src, k, x))
        cands.sort(key=lambda t: -t[0])
        v = dict(found.get(cid) or {}, deck=did, label=c["label"])
        v["tried28"] = over.get(cid) or ""
        if s and s.get("qid"): v["qid"] = s["qid"]
        e = (s or {}).get("entity") or (s or {}).get("who")
        tries = 0
        for sc, src, k, x in cands:
            if tries >= (8 if did in GROUPS_MORE else 5): break
            trial = dict(v, file=x["file"], thumb=x["thumb"], credit=x["credit"], via="%s: %s" % (src, (s or {}).get("title") or ""), size=[x["w"], x["h"]],
                         cats28=(x.get("cats") or "")[:500], assess28=x.get("assess") or "", sizeOf=x["file"])
            if k == "person":
                pe = e if src != "author" else ents.get((claims(e, "P50") or [None])[0])
                born = (claims(pe, "P569") or [""])[0].lstrip("+")[:10]
                if did in GROUPS_MORE and pe and set(claims(pe, "P31")) & GROUP_TYPES:
                    bs = [b for q in claims(pe, "P527") for b in [(claims(ents.get(q), "P569") or [""])[0].lstrip("+")[:10]] if b]
                    born = max(bs) if bs else born; trial["kind"] = "group"
                else: trial["kind"] = "human"
                trial["born"] = born or None
                if not adult(trial): continue
                died = (claims(pe, "P570") or [""])[0].lstrip("+")[:4]
                if died.isdigit() and int(died) < 1845: break  # died before photography: a painting or a statue, never them
                t = taken_date(x["credit"].get("taken"))
                if t and t.year < 1839: continue
            if not reserve(did, x["file"], cid): continue
            tries += 1
            raw = os.path.join(raw_dir, cid + ".try")
            try: open(raw, "wb").write(get(x["thumb"]))
            except Exception as err: log.append("  could not fetch %s %s" % (x["file"], err)); release(did, x["file"], cid); continue
            why = check_download(raw, k, label, did, trial.get("kind") == "group")
            if why:
                log.append("  %s: %s -> %s" % (cid, x["file"][:50], why)); release(did, x["file"], cid)
                continue
            os.replace(raw, os.path.join(raw_dir, cid))
            trial["rawOf"] = x["file"]; trial["via28"] = 1; trial.pop("why", None); trial.pop("tried18", None)
            if k != "person": trial.pop("kind", None); trial.pop("born", None)
            return cid, did, c, trial, v, len(cands), log
        if os.path.exists(os.path.join(raw_dir, cid + ".try")): os.remove(os.path.join(raw_dir, cid + ".try"))
        return cid, did, c, None, v, len(cands), log
    unrejected, unhidden = set(), set()
    for k0 in range(0, len(todo), 36):
        chunk = todo[k0:k0 + 36]
        with ThreadPoolExecutor(max_workers=6) as ex:
            results = list(ex.map(gather, chunk))
        with ThreadPoolExecutor(max_workers=6) as ex:
            picks = list(ex.map(pick, results))
        for cid, did, c, picked, v, nc, log in picks:
            for line in log: print(line)
            if picked:
                old = os.path.join(OUT, did, cid + ".webp")
                if os.path.exists(old): os.remove(old)  # rendered again by fetch
                found[cid] = picked; n_new += 1
                if cid in rejected: rejected.pop(cid); unrejected.add(cid)
                if cid in hidden and hidden[cid].startswith("turned down by eye"): hidden.pop(cid); unhidden.add(cid)
                print("%-18s %-34s <- %s (%s)" % (cid, c["label"][:34], picked["file"][:60], picked["via"][:40]))
            else:
                found[cid] = v; n_none += 1
                print("%-18s %-34s    nothing (%d candidates)" % (cid, c["label"][:34], nc))
        json.dump(found, open(os.path.join(CACHE, "found.json"), "w"), indent=1)
        # only this run's removals: `turn` may have added to these files meanwhile
        for name, gone in (("rejected.json", unrejected), ("hidden.json", unhidden)):
            cur = load(os.path.join(DATA, name), {})
            if any(c in cur for c in gone): save_json(os.path.join(DATA, name), {k: x for k, x in cur.items() if k not in gone})
        sys.stdout.flush()
    print("new pictures:", n_new, "; still none:", n_none)

def turn():
    """pics.py turn <card>[,<card>...] "why" [--hide]: the eye turns a card's current picture down."""
    found = load(os.path.join(CACHE, "found.json"), {})
    nf, hidden = load_notfiles(), load(os.path.join(DATA, "hidden.json"), {})
    why = sys.argv[3]
    for cid in sys.argv[2].split(","):
        v = found.get(cid)
        if not v or not v.get("file"): print("no picture for", cid); continue
        add_turn_down(nf, v["file"], why, "all" if "--all" in sys.argv else cid)  # --all: not a picture of the thing for any card
        p = os.path.join(OUT, v["deck"], cid + ".webp")
        if os.path.exists(p): os.remove(p)
        if "--hide" in sys.argv: hidden[cid] = "turned down by eye, %s: %s [File:%s]" % (datetime.date.today().isoformat(), why, v["file"])
        v["via28"] = 0; v.pop("tried28", None)  # the next `more` looks again, past this file
    save_json(NOTFILES, nf); save_json(os.path.join(DATA, "hidden.json"), hidden)
    json.dump(found, open(os.path.join(CACHE, "found.json"), "w"), indent=1)

def covers():
    """Round 28: how good each shipped picture is as a category's cover, 0 when it can't be one. The rule: a photograph
    (not a flag, a chart, a map or a drawing, by name, by Commons category when known, by its pixels: not a few flat
    colours or stripes), no text in view (Vision), the subject filling the square (Vision's eye-catching region covers at
    least 40% of it, near the middle), sharp (an original at least 800 px on its short side, the 320 px square not blurred).
    Commons Quality/Featured pictures score higher. scripts/build.mjs takes the best-known tile among those that score,
    the better photo breaking a tie; covers.json "pick" overrides that for a category after the eye check."""
    found = load(os.path.join(CACHE, "found.json"), {})
    cr = load(os.path.join(DATA, "credits.json"), {})
    old = load(COVERS, {})
    only = only_decks()
    out = {} if not only else dict(old.get("score", {}))
    items = [(cid, found[cid]) for cid in cr if cid in found and (not only or found[cid]["deck"] in only)]
    # the original's size, Commons categories and assessments, for pictures found before Round 28
    # (kept in .cache/pics/file-info.json, so this never writes found.json and may run beside `more`)
    info_p = os.path.join(CACHE, "file-info.json")
    info = load(info_p, {})
    lack = sorted({v["file"] for _, v in items if v.get("sizeOf") != v["file"] and v["file"] not in info})
    for x in files_named(lack) if lack else []:
        info[x["file"]] = {"size": [x["w"], x["h"]], "cats28": (x.get("cats") or "")[:500], "assess28": x.get("assess") or ""}
    if lack: json.dump(info, open(info_p, "w"))
    for _, v in items:
        if v.get("sizeOf") != v["file"] and v["file"] in info: v.update(info[v["file"]])
    cache_p = os.path.join(CACHE, "vision-covers.json")
    vc = load(cache_p, {})
    raws = {cid: os.path.join(CACHE, "raw", cid) for cid, _ in items}
    fresh = [p for cid, p in raws.items() if (vc.get(cid) or {}).get("file") != found[cid]["file"]]
    got = vision(fresh)
    for cid, p in raws.items():
        if p in got: vc[cid] = dict(got[p], file=found[cid]["file"])
    json.dump(vc, open(cache_p, "w"))
    vis = {raws[cid]: vc[cid] for cid in raws if cid in vc}
    fcs, whys = load_faces(), {}
    for cid, v in items:
        raw, f = raws[cid], cr[cid]["file"]
        web = os.path.join(OUT, v["deck"], cid + ".webp")
        if not os.path.exists(raw) or not os.path.exists(web): continue
        x = vis.get(raw) or {}
        w, h = x.get("w") or 1, x.get("h") or 1
        s = min(w, h)
        why = None
        if weak_file(f, v.get("label") or "") or NOT_PHOTO_CATS.search(v.get("cats28") or ""): why = "not a photo"
        elif flatness(web) > 0.8: why = "flat colours"
        elif min(v.get("size") or [s]) < 800: why = "small original"  # the cover is the same 320 px square; 800 px keeps it crisp
        # text big enough to read on a cover (2% of the square high), inside what the square keeps
        x0, y0, side = crop_box(v, w, h, (fcs.get(cid) or {}).get("faces") if is_person(v) else None)
        tx = [t for t in x.get("text") or [] if t[1] >= 0.4 and len(re.sub(r"\W", "", t[0])) >= 2 and t[2][3] >= 0.02 * side]
        inside = [t for t in tx if t[2][0] + t[2][2] > x0 and t[2][0] < x0 + side and t[2][1] + t[2][3] > y0 and t[2][1] < y0 + side]
        if not why and inside: why = "text: " + inside[0][0][:20]
        sal = [b for b in x.get("salient") or []]
        cover = 0.0
        if sal:
            bx = (min(b[0] for b in sal), min(b[1] for b in sal), max(b[0] + b[2] for b in sal), max(b[1] + b[3] for b in sal))
            ix = max(0, min(bx[2], x0 + side) - max(bx[0], x0)) * max(0, min(bx[3], y0 + side) - max(bx[1], y0))
            cover = ix / float(side * side)
            cx, cy = (bx[0] + bx[2]) / 2 - x0, (bx[1] + bx[3]) / 2 - y0
            if not why and (cover < 0.4 or not (0.2 * side < cx < 0.8 * side and 0.2 * side < cy < 0.8 * side)): why = "subject small or off centre"
        elif not why: why = "no subject found"
        sh = sharpness(web)
        if not why and sh < 150: why = "blurred"
        if why: out[cid] = 0; whys[cid] = why; continue
        a = (v.get("assess28") or "").lower()
        out[cid] = int(round(min(100, 30 + 30 * min(cover, 1) + min(sh, 2000) / 100 + (15 if "featured" in a else 10 if "quality" in a else 0))))
    json.dump(whys, open(os.path.join(CACHE, "cover-why.json"), "w"), indent=0)  # why each picture can't be a cover
    res = {"score": dict(sorted(out.items())), "pick": old.get("pick", {})}
    save_json(COVERS, res)
    print(len(out), "pictures judged;", sum(1 for x in out.values() if x), "can be a cover")

def coversheet():
    """pics.py coversheet: every category's world cover as the build chose it (dist/decks.json, after npm run build), on
    sheets of 40 -> .cache/pics/sheets/covers-<n>.png, for the eye (the plan's last check)."""
    from PIL import Image, ImageDraw, ImageFont
    decks = [d for d in json.load(open(os.path.join(REPO, "dist", "decks.json")))["decks"] if d.get("cv")]
    try: font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 12)
    except Exception: font = ImageFont.load_default()
    cols, tw = 8, 150
    os.makedirs(os.path.join(CACHE, "sheets"), exist_ok=True)
    for k in range(0, len(decks), 40):
        part = decks[k:k + 40]
        sheet = Image.new("RGB", (cols * (tw + 10), ((len(part) + cols - 1) // cols) * (tw + 36)), (40, 40, 48))
        d = ImageDraw.Draw(sheet)
        for i, dk in enumerate(part):
            x, y = (i % cols) * (tw + 10), (i // cols) * (tw + 36)
            cid = dk["cv"]["w"]
            sheet.paste(Image.open(os.path.join(OUT, dk["id"], cid + ".webp")).convert("RGB").resize((tw, tw)), (x + 5, y + 3))
            label = next((c["label"] for c in dk["cards"] if c["id"] == cid), "")
            d.text((x + 5, y + tw + 5), dk["name"][:24], fill=(255, 255, 255), font=font)
            d.text((x + 5, y + tw + 19), (cid.rsplit("-", 1)[-1] + " " + label)[:24] + (" +%d" % (len(dk["cv"]) - 1) if len(dk["cv"]) > 1 else ""), fill=(170, 170, 190), font=font)
        sheet.save(os.path.join(CACHE, "sheets", "covers-%d.png" % (k // 40 + 1)))
    print(len(decks), "covers on", (len(decks) + 39) // 40, "sheets")

def deckcover():
    """pics.py deckcover: a category's own cover, for one whose tiles can't show what it is about (Big Mac prices: its tiles
    are countries, so its photos are landmarks). covers.json "file" {category: "File:..."} -> pics/<category>/<category>-cover.webp
    and data/pics/deckcovers.json {category: credit}. The build makes it the cover everywhere and lists it in the credits."""
    data = load(os.path.join(DATA, "covers.json"), {})
    want = data.get("file") or {}
    old = load(os.path.join(DATA, "deckcovers.json"), {})
    out = {}
    for deck, title in sorted(want.items()):
        name = title[5:] if title.startswith("File:") else title
        cr = credits_for([name], width=1200).get(name) or {}
        lic = cr.get("licence") or ""
        if not lic or NOT_FREE.search(lic) or not FREE.match(lic): print(deck, "not a licence we may use:", lic or "none"); continue
        cid = deck + "-cover"
        raw = os.path.join(CACHE, "raw", cid)
        if not (os.path.exists(raw) and (old.get(deck) or {}).get("file") == name):
            if not cr.get("thumb"): print(deck, "no thumbnail"); continue
            os.makedirs(os.path.dirname(raw), exist_ok=True)
            open(raw, "wb").write(get(cr["thumb"]))
        render(cid, {"deck": deck, "file": name})
        out[deck] = {"file": name, "author": cr.get("author", "Unknown")[:120], "licence": lic, "licenceUrl": cr.get("licenceUrl", ""),
                     "page": cr.get("page") or ("https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(name))}
    for deck in set(old) - set(out):  # a cover no longer wanted
        f = os.path.join(OUT, deck, deck + "-cover.webp")
        if os.path.exists(f): os.remove(f)
    json.dump(out, open(os.path.join(DATA, "deckcovers.json"), "w"), indent=1, ensure_ascii=False)
    print(len(out), "category covers:", ", ".join(sorted(out)))

if __name__ == "__main__":
    {"find": find, "fetch": fetch, "faces": faces, "sheets": sheets, "credits": credits, "colours": colours, "verify": verify, "deckcover": deckcover,
     "more": more, "turn": turn, "covers": covers, "coversheet": coversheet}[sys.argv[1]]()
