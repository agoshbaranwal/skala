"""tools/film/pres.py <out.mp4>: the presentation video (13 Dec 2026, look A clean white, silent, under 30 s). Record the
screens first (tools/film/rec_ways.py stills|rush|quiz|rank), then this gathers them into test/out/film/pres-stage/ with
the stage page (tools/film/pres/index.html), renders it at 1080x1350, 30 fps (stage.py) and encodes it (tools/film/enc)."""
import sys, os, json, shutil, subprocess, bisect
from PIL import Image
OUT = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.join(HERE, "..", "..")
FILM = os.path.join(REPO, "test", "out", "film"); ST = os.path.join(FILM, "pres-stage"); FR = os.path.join(FILM, "pres-frames")
shutil.rmtree(ST, ignore_errors=True); shutil.rmtree(FR, ignore_errors=True); os.makedirs(ST + "/img")
shutil.copy(HERE + "/pres/index.html", ST); shutil.copy(REPO + "/fonts/anton-latin-400-normal.woff2", ST + "/anton.woff2")
shutil.copy(REPO + "/fonts/inter-latin-wght-normal.woff2", ST + "/inter.woff2"); shutil.copy(REPO + "/icons/icon-512.png", ST + "/icon.png")
man = {"stills": {}, "clips": {}}
for n in ["home", "today", "friends"]:
    shutil.copy(FILM + "/pres-stills/%s.png" % n, ST + "/img/%s.png" % n); man["stills"][n] = "img/%s.png" % n
for n in ["rush", "quiz", "rank"]:
    fr = sorted(json.load(open(FILM + "/pres-%s/frames.json" % n))); man["clips"][n] = []
    os.makedirs(ST + "/img/" + n)
    for k, (t, p) in enumerate(fr):
        shutil.copy(p, ST + "/img/%s/%05d.jpg" % (n, k)); man["clips"][n].append([round(t, 4), "img/%s/%05d.jpg" % (n, k)])
# the answer: Rank just after a card lands, its number and its fact on screen
rk = man["clips"]["rank"]; ts = [t for t, _ in rk]; ans = rk[max(0, bisect.bisect_right(ts, float(os.environ.get("ANSWER_AT", "2.7"))) - 1)][1]
shutil.copy(ST + "/" + ans, ST + "/img/answer.jpg"); man["stills"]["answer"] = "img/answer.jpg"
h = open(ST + "/index.html").read().replace("<script>", "<script>window.MANIFEST=%s;</script><script>" % json.dumps(man), 1)
open(ST + "/index.html", "w").write(h)
print(subprocess.run([sys.executable, HERE + "/stage.py", ST, FR], capture_output=True, text=True).stdout.strip())
print(subprocess.run([HERE + "/enc", FR + "/list.txt", OUT, "30"], capture_output=True, text=True).stdout.strip())
