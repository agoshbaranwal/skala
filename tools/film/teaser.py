"""tools/film/teaser.py <out-dir>: a 4:5 (1080x1350) 18 s teaser at 30 fps from the real screens (.cache/raw/phone-*.png)
and a Rush run (frames list), every scene change and pop on a beat of a 120 BPM track (tools/film/music.py)."""
import os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = sys.argv[1]; RUSH = sys.argv[2] if len(sys.argv) > 2 else None   # a list.txt of 30 fps Rush frames
os.makedirs(OUT, exist_ok=True)
W, H, FPS = 1080, 1350, 30
BPM = float(os.environ.get("BPM", "120"))
BEAT = 60 / BPM; BAR = 4 * BEAT; TOTAL = 9 * BAR
BG = (75, 47, 208); INK = (255, 255, 255); YEL = (255, 210, 63)
FB = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
font = lambda s: ImageFont.truetype(FB, s)
raw = lambda n: Image.open(os.path.join(REPO, ".cache", "raw", "phone-" + n + ".png")).convert("RGB")
PH_H = 1000; PH_W = int(PH_H * 390 / 844)
def phone(img):
    s = img.resize((PH_W, PH_H), Image.LANCZOS)
    m = Image.new("L", s.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, PH_W - 1, PH_H - 1), 46, fill=255)
    fr = Image.new("RGBA", (PH_W + 28, PH_H + 28), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
    d.rounded_rectangle((0, 0, PH_W + 27, PH_H + 27), 58, fill=(17, 17, 20, 255))
    fr.paste(s, (14, 14), m); return fr
screens = {k: phone(raw(k)) for k in ["home", "higher", "game", "review", "streak", "friends"]}
rush = [l.strip() for l in open(RUSH)] if RUSH else []
logo = Image.open(os.path.join(REPO, "icons", "icon-512.png")).convert("RGBA")
ease = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
def pop(x):  # 0..1 -> overshoot scale
    x = max(0, min(1, x)); return 1 + 0.12 * math.sin(math.pi * x) * (1 - x) if x < 1 else 1
# scenes: (start, end, kind, payload, caption)
B = BAR
S = [(0, B, "title", None, None),
     (B, 2 * B, "shot", "home", "A trivia game where you put things in order"),
     (2 * B, 4 * B, "rush", None, "Rush: tap the bigger one"),
     (4 * B, 5 * B, "shot", "game", "Rank: put them in order"),
     (5 * B, 6 * B, "shot", "review", "See every answer"),
     (6 * B, 7 * B, "shot", "streak", "A new game every day"),
     (7 * B, 8 * B, "shot", "friends", "Challenge your friends"),
     (8 * B, 9 * B, "end", None, None)]
def text_center(d, y, s, f, fill=INK):
    w = d.textlength(s, font=f); d.text(((W - w) / 2, y), s, font=f, fill=fill)
def phone_img(sc, t):
    if sc[2] == "rush" and rush:
        k = min(len(rush) - 1, int((t - sc[0]) * FPS)); return phone(Image.open(rush[k]).convert("RGB"))
    return screens[sc[3]]
def draw(t):
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    # a soft beat pulse in the background
    b = (t % BEAT) / BEAT; glow = int(18 * (1 - b) ** 2)
    d.ellipse((W / 2 - 700, H / 2 - 700, W / 2 + 700, H / 2 + 700), fill=(75 + glow, 47 + glow, 208 + glow // 2))
    sc = next(s for s in S if s[0] <= t < s[1]) if t < TOTAL else S[-1]
    lt = t - sc[0]
    if sc[2] == "title" or sc[2] == "end":
        sz = int(300 * pop(lt / 0.35)) if sc[2] == "title" else 260
        lg = logo.resize((sz, sz), Image.LANCZOS); im.paste(lg, ((W - sz) // 2, 330 - (sz - 300) // 2 if sc[2] == "title" else 300), lg)
        if sc[2] == "title":
            if lt >= BEAT: text_center(d, 690, "SKALA", font(int(150 * pop((lt - BEAT) / 0.3))))
            if lt >= 2 * BEAT: text_center(d, 880, "Put things in order", font(56))
            if lt >= 3 * BEAT: text_center(d, 960, "Free trivia, every day", font(44), YEL)
        else:
            text_center(d, 610, "SKALA", font(130))
            if lt >= BEAT * 0: text_center(d, 800, "Free · 14 languages · No sign-up", font(46))
            if lt >= BEAT: text_center(d, 900, "playskala.vercel.app", font(64), YEL)
        return im
    # phone scenes: slide in on the downbeat (0.25 s), the previous one slides out; a small bounce on each beat
    k = S.index(sc); prev = S[k - 1]
    x_in = ease(lt / 0.25); cx = W / 2
    ph = phone_img(sc, t); bounce = 1 + 0.012 * (1 - b) ** 3
    pw, phh = int(ph.width * bounce), int(ph.height * bounce); php = ph.resize((pw, phh))
    y = 250
    if x_in < 1 and prev[2] not in ("title",):
        old = phone_img(prev, prev[1] - 0.01)
        im.paste(old, (int(cx - old.width / 2 - W * x_in), y), old)
    im.paste(php, (int(cx - pw / 2 + W * (1 - x_in)), y - (phh - ph.height) // 2), php)
    if sc[4] and lt >= 0.0:
        f = font(54); a = ease(lt / 0.2)
        cap = Image.new("RGBA", (W, 120), (0, 0, 0, 0)); cd = ImageDraw.Draw(cap)
        w = cd.textlength(sc[4], font=f)
        if w > W - 80: f = font(46); w = cd.textlength(sc[4], font=f)
        cd.text(((W - w) / 2, 20), sc[4], font=f, fill=INK + (int(255 * a),))
        im.paste(cap, (0, int(110 - 30 * (1 - a))), cap)
    return im
n = int(TOTAL * FPS)
for i in range(n):
    draw(i / FPS).save(os.path.join(OUT, "%04d.jpg" % i), quality=92)
open(os.path.join(OUT, "list.txt"), "w").write("\n".join(os.path.join(OUT, "%04d.jpg" % i) for i in range(n)))
print("frames", n)
