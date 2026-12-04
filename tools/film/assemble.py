"""tools/film/assemble.py <name> <out.mp4> [late start in game seconds]: the first 13 s of play, a hard cut to the
run's last seconds, 3.5 s of the end screen, a 2.5 s end card, at 30 fps. Encodes with tools/film/enc (build it once:
swiftc -O tools/film/enc.swift -o tools/film/enc; this Mac has no ffmpeg)."""
import sys, json, os, subprocess, bisect
from PIL import Image
NAME, OUT = sys.argv[1], sys.argv[2]; HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, "..", "..", "test", "out", "film", NAME); FPS = 30
fr = json.load(open(D + "/frames.json")); fr.sort()
ts = [t for t, _ in fr]
def at(t): i = max(0, bisect.bisect_right(ts, t) - 1); return fr[i][1]
segs = []
first_end = 13.0
late = [t for t in ts if t > first_end + 0.5]          # frames captured near the end of the run
end_log = open(D + ".log").read()  # run rec.py with its output in test/out/film/<name>.log
ended = float([l for l in end_log.splitlines() if l.startswith("ended at")][0].split()[2])
seg2_start = float(sys.argv[3]) if len(sys.argv) > 3 else (late[0] if late else ended)
segs.append((0.0, first_end)); segs.append((seg2_start, ended + 3.5))
lst = []
for a, b in segs:
    n = int(round((b - a) * FPS))
    lst += [at(a + k / FPS) for k in range(n)]
card = D + "/endcard.jpg"; Image.open(D + "/endcard.png").convert("RGB").save(card, quality=95)
lst += [card] * int(2.5 * FPS)
open(D + "/list.txt", "w").write("\n".join(lst))
print("segments", [(round(a, 1), round(b, 1)) for a, b in segs], "seconds", round(len(lst) / FPS, 1))
print(subprocess.run([os.path.join(HERE, "enc"), D + "/list.txt", OUT, str(FPS)], capture_output=True, text=True).stdout)
