# Draws the Feral's wolf form (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this
# file. Run it with `python3 sprites/wolf/draw.py`, then `npm run sprites`.
#
# The agile form, after the designer's reference (2026-12-11): a big, shaggy dark-brown wolf
# prowling, side-on and facing right, the head carried low and level with the shoulders, the near
# foreleg lifted mid-step with the paw hanging, pale grey stockings on its lower legs, a bushy
# tail trailing behind. The Feral's mark is on it: eyes that glow green and leaf-green vines
# wound over its back.
#
# Drawn in cell coordinates (48×48, feet at y 43, anchor [24, 46]).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from beast import ellipse  # noqa: E402
from pixel import Unit, capsule  # noqa: E402

PALETTE = {
    "k": "#16121a",  # outline
    "a": "#231b1c",  # fur: deep
    "b": "#3d2f2a",  #      dark
    "c": "#5f4a38",  #      base
    "d": "#8a6c4c",  #      light
    "n": "#5a5a62",  # stockings: dark
    "o": "#9a9aa4",  #            light
    "S": "#f0e6c8",  # fangs
    "g": "#1e4a2c",  # leaf: dark
    "f": "#3e8a3c",  #       base
    "e": "#86c45c",  #       light
    "V": "#b6ff7a",  # glowing eyes
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE)


def fur(u, v):
    """Fur lit from the upper left: a light ruff on top, base through the middle, dark below."""
    if v < -0.6:
        return "d" if u < 0.3 else "c"
    if v < 0.0:
        return "c"
    return "b" if v < 0.55 else "a"


def tail(name, bob=0):
    T = U.canvas()
    # bushy, sweeping out and down from the rump in a curve, its tip pale
    pts = [(9, 23), (4, 25), (2, 31), (4, 38)]
    for (ax, ay), (bx, by), r in zip(pts, pts[1:], (3.0, 3.4, 3.0)):
        capsule(T, ax, ay + bob, bx, by + bob, r,
                lambda t, s, last=(bx == 4): "d" if last and t > 0.5 else ("c" if s < 0.4 else "b"))
    T.outline()
    return U.save(T, name)


def body(name, bob=0):
    B = U.canvas()
    ellipse(B, 22, 25 + bob, 13, 7, fur)          # the long barrel
    ellipse(B, 13, 26 + bob, 7, 7, fur)           # the hindquarters
    ellipse(B, 31, 24 + bob, 8, 8, fur)           # the deep chest
    ellipse(B, 30, 19 + bob, 8, 5, fur)           # the shaggy ruff over the shoulders
    B.outline()
    for x in range(14, 40, 3):                      # a shaggy, spiky ruff along the top
        top = next((y for y in range(B.h) if B.get(x, y) != "."), None)
        if top is not None and top > 2:
            B.set(x, top - 1, "k")
            B.set(x, top, "d")
            B.set(x + 1, top, "c")
            B.set(x + 1, top - 1, "k")
    for x in range(25, 38, 3):                      # and a fringe hanging under the chest
        bottom = max((y for y in range(B.h) if B.get(x, y) != "."), default=None)
        if bottom is not None:
            B.set(x, bottom, "c")
            B.set(x, bottom + 1, "b")
            B.set(x, bottom + 2, "k")
    for i in range(10):                            # vines wound over the back
        B.set(18 + i * 1.2, 17 + i * 0.9 + bob, "f" if i % 2 == 0 else "g")
        B.set(18 + i * 1.2, 18 + i * 0.9 + bob, "e" if i % 3 == 0 else "g")
    return U.save(B, name)


def head(name, bob=0):
    H = U.canvas()
    # the head low and level with the shoulders, the muzzle pushed forward, the ears pricked
    ellipse(H, 39, 22 + bob, 6, 5.2, fur)
    capsule(H, 41, 24 + bob, 46, 26 + bob, 2.4, lambda t, s: "d" if s < 0.3 else "c")   # the muzzle
    for ex in (35, 40):                                                                   # ears
        capsule(H, ex + 0.5, 19 + bob, ex + 1, 14 + bob, 1.7, lambda t, s: "b" if s > 0 else "c")
    H.outline()
    H.set(47, 26 + bob, "k")                                                              # the nose
    H.set(47, 25 + bob, "k")
    H.set(42, 21 + bob, "V")                                                              # the glowing eye
    H.set(43, 21 + bob, "V")
    H.set(41, 20 + bob, "k")                                                              # a hard brow
    H.set(42, 20 + bob, "k")
    H.set(43, 20 + bob, "k")
    H.set(44, 28 + bob, "S")                                                              # a fang
    return U.save(H, name)


def leg(name, pts, widths, color, stocking=True):
    """A leg through the points; the lower part in a pale grey stocking, ending in a paw."""
    L = U.canvas()
    for (ax, ay), (bx, by), w in zip(pts, pts[1:], widths):
        capsule(L, ax, ay, bx, by, w, lambda t, s: color)
    fx, fy = pts[-1]
    if stocking:
        capsule(L, pts[-2][0] * 0.4 + fx * 0.6, pts[-2][1] * 0.4 + fy * 0.6, fx, fy, widths[-1] + 0.2,
                lambda t, s: "o" if s < -0.4 else "n")
    ellipse(L, fx + 1, fy + 0.5, 3.2, 1.6, lambda u, v: "n")          # the paw
    L.outline()
    return U.save(L, name)


tail("tail")
body("body")
head("head")
leg("leg_near_front_up", [(31, 27), (37, 31), (38, 38)], [3.4, 2.6], "d")
leg("leg_far_front", [(29, 28), (29, 36), (30, 42)], [3.0, 2.2], "a")
leg("leg_far_rear", [(18, 28), (21, 35), (18, 41)], [3.2, 2.2], "a")
leg("leg_near_rear", [(12, 28), (16, 34), (12, 41)], [3.6, 2.4], "c")


def frame(name, duration, shift=(0, 0)):
    sx, sy = shift[0], shift[1] - 4          # the body rides 4 px up from where it's drawn
    layers = [U.layer("tail", sx, sy), U.layer("leg_far_front"), U.layer("leg_far_rear"),
              U.layer("body", sx, sy), U.layer("leg_near_rear"), U.layer("head", sx, sy),
              U.layer("leg_near_front_up", sx, sy)]
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [frame("idle_0", 400)]
TAGS = [("idle", "idle_0", "idle_0")]
U.write(FRAMES, TAGS)
