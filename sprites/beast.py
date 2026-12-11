# Shared helpers for the Feral's beast forms (sprites/bear, sprites/wolf, sprites/stag;
# docs/SPRITES.md). They draw side-on animals facing right with the helpers from sprites/pixel.py.
from pixel import capsule


def ellipse(cv, cx, cy, rx, ry, color):
    """A filled ellipse; `color(u, v)` picks each pixel's color, u and v running -1 to 1 across it
    (v negative at the top, the lit side)."""
    for y in range(cv.h):
        for x in cv.xs():
            u, v = (x - cx) / rx, (y - cy) / ry
            if u * u + v * v <= 1.0:
                cv.set(x, y, color(u, v))


def fur(light, base, dark, deep=None):
    """Fur colored by height across a body: light on top, then base, then dark below."""
    def pick(u, v):
        if v < -0.5:
            return light
        if v < 0.25:
            return base
        return dark if deep is None or v < 0.7 else deep
    return pick
