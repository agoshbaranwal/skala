#!/usr/bin/env python3
"""Draws the app icons (home screen, browser tab) from the Triviw mark (his pick C,
8 Nov 2026): a T made of two tiles, a white bar over a yellow stem, on violet.
Run once after changing the mark:
    python3 scripts/make-icons.py
Writes icons/icon-192.png, icon-512.png, maskable-512.png, apple-180.png."""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "icons")
VIOLET, WHITE, SUN = (90, 63, 224), (255, 255, 255), (255, 210, 63)
# The mark on a 96-unit square: (x, y, w, h, radius, colour).
TILES = [(16, 18, 64, 22, 8, WHITE), (37, 45, 22, 34, 8, SUN)]

def draw(size, scale):
    k = 4  # drawn large, then scaled down, for smooth edges
    S = size * k
    im = Image.new("RGBA", (S, S), VIOLET + (255,))
    d = ImageDraw.Draw(im)
    # The T is scaled about the centre: 1 fills the icon as the mark does; less leaves room
    # for a phone that cuts the icon to a circle.
    u = S / 96 * scale
    off = (S - 96 * u) / 2
    for x, y, w, h, r, fill in TILES:
        d.rounded_rectangle((off + x * u, off + y * u, off + (x + w) * u, off + (y + h) * u), radius=int(r * u), fill=fill)
    return im.resize((size, size), Image.LANCZOS)

os.makedirs(OUT, exist_ok=True)
draw(192, 1).save(os.path.join(OUT, "icon-192.png"))
draw(512, 1).save(os.path.join(OUT, "icon-512.png"))
# A maskable icon is cut to a circle or squircle by the phone: keep the T in the middle.
draw(512, 0.72).save(os.path.join(OUT, "maskable-512.png"))
draw(180, 1).save(os.path.join(OUT, "apple-180.png"))
print("icons written to", OUT)
