#!/usr/bin/env python3
"""Ikoner för Separationslabbet: en tratt med sand i och en droppe under, på mörkgrön botten."""
import os
from PIL import Image, ImageDraw

GRON = (47, 107, 79)
PAPER = (251, 247, 239)
SAND = (201, 168, 106)
VATTEN = (127, 182, 207)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), GRON)
    d = ImageDraw.Draw(im)
    # tratt: triangel med rör
    m = int(S * 0.16) if maskable else int(S * 0.12)
    topp = int(S * 0.26)
    d.polygon([(m, topp), (S - m, topp), (S // 2 + int(S * 0.07), int(S * 0.58)),
               (S // 2 - int(S * 0.07), int(S * 0.58))], fill=PAPER)
    d.rectangle([S // 2 - int(S * 0.055), int(S * 0.58), S // 2 + int(S * 0.055), int(S * 0.70)], fill=PAPER)
    # sand i tratten
    d.polygon([(m + int(S * 0.06), topp + int(S * 0.035)), (S - m - int(S * 0.06), topp + int(S * 0.035)),
               (S // 2 + int(S * 0.045), int(S * 0.40)), (S // 2 - int(S * 0.045), int(S * 0.40))], fill=SAND)
    # droppe under röret
    dx, dy, r = S // 2, int(S * 0.80), int(S * 0.055)
    d.ellipse([dx - r, dy - r, dx + r, dy + r], fill=VATTEN)
    d.polygon([(dx - r, dy), (dx, dy - int(r * 2.2)), (dx + r, dy)], fill=VATTEN)
    if not maskable:
        rq = int(S * 0.035)
        d.ellipse([S * .82 - rq, S * .18 - rq, S * .82 + rq, S * .18 + rq], fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512, maskable=True).save(os.path.join(PUB, "icon-maskable-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    print("ikoner skrivna")


main()
