#!/usr/bin/env python3
"""Draws the app icons (home screen, browser tab) from the RankUp mark: three
rising bars on the Today yellow. Run once after changing the mark:
    python3 scripts/make-icons.py
Writes icons/icon-192.png, icon-512.png, maskable-512.png, apple-180.png."""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "icons")
INK, SUN = (23, 18, 43), (255, 210, 63)
BARS = [((6, 40, 18, 28), (255, 255, 255)), ((28, 24, 18, 44), (61, 220, 151)), ((50, 8, 18, 60), (255, 122, 107))]

def draw(size, inset, rounded):
    k = 4  # drawn large, then scaled down, for smooth edges
    S = size * k
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.22), fill=SUN)
    else: d.rectangle((0, 0, S, S), fill=SUN)
    # The mark is drawn on a 74-unit square, centred, `inset` of the icon on each side.
    box = S * (1 - 2 * inset)
    u = box / 74
    ox = oy = S * inset
    line = max(2, round(4.2 * u))
    for (x, y, w, h), fill in BARS:
        d.rounded_rectangle((ox + x * u, oy + y * u, ox + (x + w) * u, oy + (y + h) * u), radius=int(4 * u), fill=fill, outline=INK, width=line)
    return im.resize((size, size), Image.LANCZOS)

os.makedirs(OUT, exist_ok=True)
draw(192, 0.16, False).save(os.path.join(OUT, "icon-192.png"))
draw(512, 0.16, False).save(os.path.join(OUT, "icon-512.png"))
# A maskable icon is cut to a circle or squircle by the phone: keep the mark in the middle 60%.
draw(512, 0.24, False).save(os.path.join(OUT, "maskable-512.png"))
draw(180, 0.16, False).save(os.path.join(OUT, "apple-180.png"))
print("icons written to", OUT)
