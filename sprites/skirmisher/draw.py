# Draws the Skirmisher (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/skirmisher/draw.py`, then `npm run sprites`. Edit here and rerun
# rather than hand-editing a generated grid.
#
# The design follows the Skirmisher's token art (public/art/units/skirmisher.png): a gaunt,
# grey-green elf with long black hair tied up in a topknot, a black mask across the eyes with
# one glowing yellow eye showing, long pointed ears, a long olive leather coat, studded and
# spiked leather bracers, and a dark recurve bow with barbs along its back.
#
# Drawn in cell coordinates (48×48, feet at y 44, anchor [24, 46]).
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pixel import Unit, capsule, shade, toward  # noqa: E402

PALETTE = {
    "k": "#15141a",  # outline, and the mask
    "A": "#3d4943",  # skin: dark
    "B": "#6e7e72",  #       base
    "C": "#a4b1a0",  #       light
    "H": "#2a2935",  # hair
    "I": "#4c4a5e",  # hair: sheen
    "G": "#2c3620",  # coat: dark
    "F": "#535f30",  #       base
    "E": "#8a9352",  #       light
    "L": "#3a2418",  # leather: dark (the bow's wood too)
    "M": "#6b4228",  #          base
    "N": "#a0683a",  #          light
    "Y": "#ffd23c",  # the glowing eye
    "S": "#c3bdb0",  # bone: barbs, studs, arrowheads, the bowstring
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE)


# ---------------------------------------------------------------- legs
def legs(name, near=(0, 0), far=(0, 0)):
    """Slim legs in dark trousers and knee-high boots. near/far: (foot shift, foot lift)."""
    L = U.canvas()
    top = 30

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            l = round(hip[0] + (foot[0] - hip[0]) * t)
            r = round(hip[1] + (foot[1] - hip[1]) * t)
            for x in range(l, r + 1):
                u = (x - l) / max(1, r - l)
                if y >= foot_y - 6:  # the boot
                    c = ("N" if lit else "M") if u < 0.35 else ("M" if lit else "L")
                    if y == foot_y - 6:
                        c = "L"
                else:
                    c = ("F" if lit else "G") if u < 0.4 else "G"
                L.set(x, y, c)

    ny, fy = 42 - near[1], 42 - far[1]
    leg((19, 23), (17 + near[0], 20 + near[0]), ny, True)
    leg((24, 28), (26 + far[0], 29 + far[0]), fy, False)
    L.rows(ny + 1, 16 + near[0], ["NMMMMMM", "MMMLLLL"])  # toes to the right
    L.rows(fy + 1, 25 + far[0], ["MMMMLLL", "LLLLLLL"])
    L.outline()
    return U.save(L, name)


# ---------------------------------------------------------------- body: coat, head, hair
def torso(name):
    B = U.canvas()
    # the coat, lit from the left: shoulders, a slim waist, a belt, then long skirts flaring out,
    # split at the front over the legs, the back tail longer and swept behind him
    rows = {15: (18, 28), 16: (17, 29), 17: (17, 29), 18: (17, 29), 19: (18, 29), 20: (18, 28),
            21: (18, 28), 22: (18, 28), 23: (19, 28), 24: (19, 27), 25: (19, 27), 26: (19, 27)}
    for y in range(27, 39):
        rows[y] = (19 - (y - 27) // 2 - (1 if y > 32 else 0), 28 + (y - 27) // 3)
    for y, (l, r) in rows.items():
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            c = "E" if u < 0.2 and y < 31 else ("F" if u < 0.62 else "G")
            if y >= 31 and 21 <= x <= 25:
                continue                       # the split at the front, legs showing through
            if y > 35 and x > 20:
                continue                       # the front skirt is shorter than the back tail
            B.set(x, y, c)
    for x in range(19, 28):                    # the belt and its buckle
        B.set(x, 27, "M" if x < 24 else "L")
        B.set(x, 28, "L")
    B.set(22, 27, "S")
    B.set(22, 28, "N")
    for y in range(16, 27):                    # the coat's front edge down the chest
        B.set(25, y, "G")
    for x, y in ((18, 33), (17, 35), (19, 36)):
        B.set(x, y, "G")                       # creases in the tail
    # hood, bunched around the neck
    B.rows(13, 19, ["GFFFFFG", "GFEEFFGG", "GFFFFGG"])
    # head, turned right: the topknot, black hair over the back of the head, the face on the
    # right with the mask across it and one yellow eye
    B.rows(1, 19, [
        "    kkk    ",
        "   kIHk    ",
        "    kHk    ",
        "  kkkkkkk  ",
        " kHIIHHHHk ",
        "kHIHHHHHCCk",
        "kHHHHHBCCCk",
        "kHHHHkkkkYk",
        "kHHHHBBCCBk",
        "kHHHHABBCk ",
        "kHHHHkABBk ",
        " kHHH kkk  ",
    ])
    B.outline()
    return U.save(B, name)


def hair(name):
    """Long hair falling down his back, behind the coat."""
    H = U.canvas()
    for y in range(12, 25):
        w = 3 if y < 20 else 2
        x0 = 18 - (y - 12) // 4
        for x in range(x0, x0 + w):
            H.set(x, y, "I" if (x + y) % 5 == 0 else "H")
    H.outline()
    return U.save(H, name)


def ear(name):
    """The long pointed ear, sweeping back and up over the hair."""
    E = U.canvas()
    E.record = set()
    E.rows(5, 14, [
        " C      ",
        " CCB    ",
        "  BCBB  ",
        "   ABBBB",
        "     AAB",
    ])
    E.ring(E.record)
    return U.save(E, name)


def quiver(name):
    """A leather quiver slung across his back, arrows showing over his near shoulder."""
    Q = U.canvas()
    capsule(Q, 16, 14, 20, 27, 2.2,
            lambda t, s: "L" if abs(t - 0.2) < 0.05 else shade(s, ((-0.6, "N"), (0.8, "M"), (9, "L"))))
    Q.outline()
    Q.record = set()
    for x0, y0 in ((13, 10), (15, 9)):  # two arrows' fletching over the shoulder
        Q.rows(y0, x0, ["S", "E", "E"])
    Q.ring(Q.record)
    return U.save(Q, name)


def far_arm(name):
    """His far arm, mostly hidden: the sleeve and bracer behind his hip, the hand at the belt."""
    F = U.canvas()
    capsule(F, 28, 17, 30, 23, 2.2, lambda t, s: "G" if s > -0.5 else "F")
    capsule(F, 30, 23, 29, 28, 2.0, lambda t, s: "L" if s > -0.3 else "M")
    F.rows(28, 28, ["AB", "AA"])
    F.outline()
    return U.save(F, name)


# ---------------------------------------------------------------- near arm and the bow
BOW = {
    # shoulder, elbow, the bow hand (the grip), the upper limb's direction (degrees clockwise
    # from straight up), the bow's half length, its draw (how far the string is pulled back,
    # 0 at rest)
    "rest": ((21, 16), (23, 23), (31, 27), 6, 12.5, 0),
}


def bow_arm(name, pose):
    (sx, sy), (ex, ey), (gx, gy), angle, half, draw = BOW[pose]
    ax, ay = toward(angle)          # along the bow, toward the upper tip
    fx, fy = toward(angle + 90)     # across it, toward the target: the bow's back
    A = U.canvas()

    def limb(s):
        """The bow's centerline at s (-1 lower tip, 1 upper tip): bowed toward the target,
        the tips flicking forward again (a recurve)."""
        o = 2.4 * (1 - s * s) + 2.2 * max(0.0, abs(s) - 0.78) / 0.22 - 1.2
        return gx + ax * s * half + fx * o, gy + ay * s * half + fy * o

    # the string, from tip to tip, pulled back by `draw` at its middle
    (t0x, t0y), (t1x, t1y) = limb(-1), limb(1)
    mx, my = (t0x + t1x) / 2 - fx * draw, (t0y + t1y) / 2 - fy * draw
    for (px, py), (qx, qy) in (((t0x, t0y), (mx, my)), ((mx, my), (t1x, t1y))):
        n = round(max(abs(qx - px), abs(qy - py)))
        for i in range(n + 1):
            A.set(px + (qx - px) * i / n, py + (qy - py) * i / n, "S")
    A.record = set()
    steps = 80
    for i in range(steps + 1):
        s = -1 + 2 * i / steps
        x, y = limb(s)
        r = 1.0 if abs(s) < 0.15 else (0.7 if abs(s) < 0.8 else 0.3)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if math.hypot(dx, dy) <= r + 0.2:
                    side = dx * fx + dy * fy
                    A.set(x + dx, y + dy, "L" if abs(s) < 0.15 else ("N" if side < 0.2 else "M"))
    for s in (-0.66, -0.42, 0.42, 0.66):  # barbs along the back of each limb
        x, y = limb(s)
        lean = -ax if s > 0 else ax       # raked toward the grip
        A.set(x + fx * 1.6 + lean * 0.6, y + fy * 1.6 + lean * 0.6, "L")
        A.set(x + fx * 2.6 + lean * 1.4, y + fy * 2.6 + lean * 1.4, "S")
    bow, A.record = A.record, set()
    # the arm: a coat sleeve to the elbow, the spiked bracer, a hand closed on the grip
    capsule(A, sx, sy, ex, ey, 2.4, lambda t, s: shade(-s, ((-0.8, "E"), (0.9, "F"), (9, "G"))))
    capsule(A, ex, ey, gx - 1.0, gy - 1.2, 2.1,
            lambda t, s: "S" if (abs(t - 0.45) < 0.12 and -s < -0.6) else shade(-s, ((-0.6, "N"), (0.8, "M"), (9, "L"))))
    for t in (0.3, 0.65):  # spikes on the bracer's outer edge
        x, y = ex + (gx - ex) * t, ey + (gy - ey) * t
        A.set(x - 2.9, y, "S")
    A.rows(round(gy) - 2, round(gx) - 2, [" BC ", "BCCB", "kBkA", " AA "])
    arm, A.record = A.record, None
    A.outline(only=arm)
    A.ring(bow)
    return U.save(A, name)


# ---------------------------------------------------------------- draw the parts
quiver("quiver")
hair("hair")
far_arm("farm")
legs("legs")
torso("torso")
ear("ear")
bow_arm("arm_rest", "rest")


def frame(name, duration, arm_pose="rest", legs_part="legs", shift=(0, 0)):
    """shift moves everything above the legs: the body's bob and lean."""
    sx, sy = shift
    layers = [U.layer(p, sx, sy) for p in ("quiver", "hair", "farm")]
    layers.append(U.layer(legs_part))
    layers += [U.layer(p, sx, sy) for p in ("torso", "ear", f"arm_{arm_pose}")]
    return {"name": name, "duration": duration, "layers": layers}


U.write([frame("idle_0", 400)], [("idle", "idle_0", "idle_0")])
