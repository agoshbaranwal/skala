#!/usr/bin/env python3
"""Every icon and splash screen the stores and browsers ask for, drawn from Skala's mark (his pick, 11 Nov 2026: three
tiles stacked in order, each wider than the one above, the widest yellow; white on violet). Run after changing the mark:
python3 tools/make-assets.py

  icons/icon-192.png, icon-512.png        purpose "any": the rounded mark on a clear corner
  icons/maskable-192.png, maskable-512.png full-bleed violet, the mark inside Android's safe circle
  icons/monochrome-512.png                 the mark alone, white on clear (Android's themed icons)
  icons/apple-180.png                      full-bleed: iOS rounds the corners itself
  icons/favicon-32.png                     for browsers without SVG favicons
  icons/shortcut-*.png                     the home screen's long-press shortcuts
  splash/*.png                             iPhone and iPad launch screens (Classic's violet, like the game)
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIOLET, WHITE, SUN, INK, BG = (75, 47, 208), (255, 255, 255), (255, 210, 63), (23, 18, 43), (75, 47, 208)
SS = 4  # draw big, shrink smooth

def rr(d, box, r, fill):
    d.rounded_rectangle(box, radius=r, fill=fill)

# The mark's tiles on a 96 square: x, y, width, height, radius, and whether it is the yellow one (src/ui.js MARK).
MARK = [(30, 16, 36, 17, 7, False), (22, 39, 52, 17, 7, False), (14, 62, 68, 17, 7, True)]

def tee(d, cx, cy, s, bar=WHITE, stem=SUN):
    """The mark's three tiles, centred on (cx, cy), s = size of the 96-unit mark."""
    u = s / 96
    ox, oy = cx - 48 * u, cy - 47.5 * u
    for x, y, w, h, r, sun in MARK:
        rr(d, (ox + x * u, oy + y * u, ox + (x + w) * u, oy + (y + h) * u), r * u, stem if sun else bar)

def canvas(w, h, bg=(0, 0, 0, 0)):
    im = Image.new("RGBA", (w * SS, h * SS), bg)
    return im, ImageDraw.Draw(im)

def save(im, w, h, path, flat=None):
    out = im.resize((w, h), Image.LANCZOS)
    if flat:
        base = Image.new("RGB", (w, h), flat); base.paste(out, (0, 0), out); out = base
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out.save(path, optimize=True)

def icon_any(n):
    im, d = canvas(n, n)
    S = n * SS
    rr(d, (0, 0, S - 1, S - 1), S * 22 / 96, VIOLET)
    tee(d, S / 2, S / 2, S)
    save(im, n, n, os.path.join(ROOT, "icons", "icon-%d.png" % n))

def icon_full(n, path, scale=1.0):
    im, d = canvas(n, n, VIOLET + (255,))
    S = n * SS
    tee(d, S / 2, S / 2, S * scale)
    save(im, n, n, path, flat=VIOLET)

def icon_mono(n):
    im, d = canvas(n, n)
    S = n * SS
    tee(d, S / 2, S / 2, S * 0.78, bar=WHITE, stem=WHITE)
    save(im, n, n, os.path.join(ROOT, "icons", "monochrome-%d.png" % n))

def shortcut(name, bg, draw):
    n = 192
    im, d = canvas(n, n, bg + (255,))
    draw(d, n * SS)
    save(im, n, n, os.path.join(ROOT, "icons", "shortcut-%s.png" % name), flat=bg)

def cal(d, S):
    rr(d, (S * 0.25, S * 0.24, S * 0.75, S * 0.78), S * 0.08, WHITE)
    d.rectangle((S * 0.25, S * 0.24 + S * 0.08, S * 0.75, S * 0.38), fill=INK)
    rr(d, (S * 0.25, S * 0.24, S * 0.75, S * 0.38), S * 0.08, INK)
    for i in range(3):
        for j in range(2):
            x, y = S * (0.32 + i * 0.13), S * (0.47 + j * 0.15)
            rr(d, (x, y, x + S * 0.09, y + S * 0.09), S * 0.02, SUN if (i, j) == (1, 0) else (210, 205, 225))

def fire(d, S):
    import math
    pts = []
    for k in range(80):
        a = k / 80 * 2 * math.pi
        s = math.sin(a / 2)
        sx = math.sin(a) * abs(s) ** 1.4 / 0.69
        v = (1 + math.cos(a)) / 2
        pts.append((S / 2 + sx * S * 0.27, S * 0.8 - v * S * 0.6))
    d.polygon(pts, fill=WHITE)
    core = []
    for k in range(60):
        a = k / 60 * 2 * math.pi
        s = math.sin(a / 2)
        sx = math.sin(a) * abs(s) ** 1.4 / 0.69
        v = (1 + math.cos(a)) / 2
        core.append((S / 2 + sx * S * 0.12, S * 0.78 - v * S * 0.28))
    d.polygon(core, fill=SUN)

def splash(w, h):
    im, d = canvas(w, h, BG + (255,))
    W, H = w * SS, h * SS
    s = min(W, H) * 0.28
    x, y = W / 2 - s / 2, H / 2 - s / 2 - H * 0.03
    rr(d, (x, y, x + s, y + s), s * 22 / 96, WHITE)
    tee(d, W / 2, y + s / 2, s, bar=VIOLET)
    save(im, w, h, os.path.join(ROOT, "splash", "splash-%dx%d.png" % (w, h)), flat=BG)

# iPhone and iPad screens (portrait, in pixels) and the CSS size + pixel ratio each answers to.
SPLASH = [
    (1320, 2868, 440, 956, 3), (1206, 2622, 402, 874, 3), (1290, 2796, 430, 932, 3), (1179, 2556, 393, 852, 3),
    (1284, 2778, 428, 926, 3), (1170, 2532, 390, 844, 3), (1080, 2340, 360, 780, 3), (1125, 2436, 375, 812, 3),
    (1242, 2688, 414, 896, 3), (828, 1792, 414, 896, 2), (1242, 2208, 414, 736, 3), (750, 1334, 375, 667, 2),
    (640, 1136, 320, 568, 2), (2048, 2732, 1024, 1366, 2), (2064, 2752, 1032, 1376, 2), (1668, 2388, 834, 1194, 2),
    (1640, 2360, 820, 1180, 2), (1668, 2224, 834, 1112, 2), (1620, 2160, 810, 1080, 2), (1536, 2048, 768, 1024, 2),
    (1488, 2266, 744, 1133, 2),
]

if __name__ == "__main__":
    for n in (192, 512): icon_any(n)
    for n in (192, 512): icon_full(n, os.path.join(ROOT, "icons", "maskable-%d.png" % n), scale=0.74)
    icon_mono(512)
    icon_full(180, os.path.join(ROOT, "icons", "apple-180.png"), scale=0.86)
    im, d = canvas(32, 32); S = 32 * SS; rr(d, (0, 0, S - 1, S - 1), S * 22 / 96, VIOLET); tee(d, S / 2, S / 2, S); save(im, 32, 32, os.path.join(ROOT, "icons", "favicon-32.png"))
    shortcut("today", SUN, cal)
    shortcut("streak", (255, 90, 54), fire)
    for (w, h, cw, ch, r) in SPLASH: splash(w, h)
    # the link tags the page needs, printed for index.html
    tags = []
    for (w, h, cw, ch, r) in SPLASH:
        tags.append('<link rel="apple-touch-startup-image" media="(device-width: %dpx) and (device-height: %dpx) and (-webkit-device-pixel-ratio: %d) and (orientation: portrait)" href="splash/splash-%dx%d.png">' % (cw, ch, r, w, h))
    open(os.path.join(ROOT, "splash", "tags.html"), "w").write("\n".join(tags) + "\n")
    print("icons and %d splash screens written" % len(SPLASH))
