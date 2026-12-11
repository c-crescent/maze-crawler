# Draws the Skirmisher (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/skirmisher/draw.py`, then `npm run sprites`. Edit here and rerun
# rather than hand-editing a generated grid.
#
# The design follows the Skirmisher's token art (public/art/units/skirmisher.png): a gaunt,
# grey-green elf with long black hair tied up in a topknot, a black mask across the eyes with
# one glowing yellow eye showing, long pointed ears, a long olive leather coat, studded and
# spiked leather bracers, and a dark recurve bow with barbs along its back.
#
# The pose follows the designer's reference (2026-12-11): nearly facing us, feet planted apart,
# both arms out from his sides, the bow upright in his front hand and an arrow in the other.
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
    """Straight legs planted apart, dark trousers and knee-high boots. near/far: (foot shift,
    foot lift)."""
    L = U.canvas()
    top = 29

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            l = round(hip[0] + (foot[0] - hip[0]) * t)
            r = round(hip[1] + (foot[1] - hip[1]) * t)
            for x in range(l, r + 1):
                u = (x - l) / max(1, r - l)
                if y >= foot_y - 6:  # the boot, a turned-down cuff at its top
                    c = ("N" if lit else "M") if u < 0.35 else ("M" if lit else "L")
                    if y == foot_y - 6:
                        c = "N" if u < 0.5 else "M"
                    if y == foot_y - 5:
                        c = "L"
                else:
                    c = ("F" if lit else "G") if u < 0.4 else "G"
                L.set(x, y, c)

    ny, fy = 42 - near[1], 42 - far[1]
    leg((19, 23), (17 + near[0], 21 + near[0]), ny, True)
    leg((25, 29), (27 + far[0], 31 + far[0]), fy, False)
    L.rows(ny + 1, 16 + near[0], ["NMMMMM", "MMLLLL"])
    L.rows(fy + 1, 27 + far[0], ["MMMMLL", "LLLLLL"])
    L.outline()
    return U.save(L, name)


# ---------------------------------------------------------------- body: coat, head, hair
def torso(name):
    B = U.canvas()
    # the coat, nearly facing us, lit from the left: the chest narrowing to a belted waist, then
    # skirts split at the front with the legs between them
    rows = {y: (17 + (y - 17) // 4, 30 - (y - 17) // 4) for y in range(17, 27)}
    for y in range(27, 38):
        rows[y] = (19 - (y - 27) // 3, 28 + (y - 27) // 3)
    for y, (l, r) in rows.items():
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            c = "E" if u < 0.18 else ("F" if u < 0.66 else "G")
            if y >= 29 and 22 <= x <= 25 + (y - 29) // 4:
                continue                       # the split at the front, legs showing through
            B.set(x, y, c)
    for y in range(29, 38):                    # the skirts' inner edges
        B.set(21, y, "G")
    for i in range(12):                        # the quiver strap across the chest
        x, y = 19 + i, 17 + i * 0.85
        B.set(x, y, "M")
        B.set(x, y + 1, "L")
    for x in range(19, 29):                    # the belt and its buckle
        B.set(x, 27, "M" if x < 25 else "L")
        B.set(x, 28, "L")
    B.rows(27, 23, ["SS", "NL"])
    # the hood, down, lying in folds around his neck and over his shoulders
    B.rows(13, 16, [
        "     GFFFFFG    ",
        "  GGFEEFFFFFGGG ",
        " GFEEEFFFFFFFFGG",
        " GEEFFFGFFFFFGGG",
        "  GFFFG FFFFGGG ",
    ])
    # head, nearly facing us: the topknot, black hair falling either side of the face, the mask
    # across it and both eyes glowing yellow
    B.rows(1, 20, [
        "     kkk   ",
        "    kIHk   ",
        "     kk    ",
        "   kkkkkk  ",
        "  kHIIHHHk ",
        " kHIHHHHHHk",
        " kHHBCCCHHk",
        " kHkkkkkkHk",
        " kHkYkkYkHk",
        " kHBCCCCBHk",
        " kHABCCBAHk",
        "  kHABBAHk ",
        "  kHkAAkHk ",
    ])
    B.outline()
    return U.save(B, name)


def hair(name):
    """Long hair falling behind his shoulders."""
    H = U.canvas()
    for y in range(11, 22):
        for x in range(20, 31):
            if x in (20, 21, 29, 30) or y < 14:
                H.set(x, y, "I" if (x + y) % 5 == 0 else "H")
    H.outline()
    return U.save(H, name)


def ear(name):
    """The long pointed ear, sweeping up and back from the side of his head."""
    E = U.canvas()
    E.record = set()
    E.rows(4, 15, [
        "C     ",
        "CB    ",
        " CBB  ",
        "  ABBB",
        "   AAB",
    ])
    E.ring(E.record)
    return U.save(E, name)


def quiver(name):
    """A leather quiver on his back, arrows showing over his shoulder."""
    Q = U.canvas()
    capsule(Q, 30, 11, 28, 22, 2.0,
            lambda t, s: "L" if abs(t - 0.15) < 0.06 else shade(s, ((-0.6, "N"), (0.8, "M"), (9, "L"))))
    Q.outline()
    Q.record = set()
    for x0, y0 in ((29, 8), (31, 7), (33, 8)):  # fletching
        Q.rows(y0, x0, ["S", "E", "E"])
    Q.ring(Q.record)
    return U.save(Q, name)


def arm(A, shoulder, elbow, hand, lit=True):
    """A coat sleeve to the elbow, a studded, spiked leather bracer, a closed hand. Returns the
    pixels drawn, for their outline."""
    (sx, sy), (ex, ey), (hx, hy) = shoulder, elbow, hand
    A.record = set()
    capsule(A, sx, sy, ex, ey, 2.3,
            lambda t, s: shade(-s if lit else s, ((-0.8, "E"), (0.9, "F"), (9, "G"))))
    capsule(A, ex, ey, hx, hy - 1, 2.0,
            lambda t, s: "S" if abs(t - 0.5) < 0.12 and abs(s) < 0.6
            else shade(-s if lit else s, ((-0.6, "N"), (0.8, "M"), (9, "L"))))
    out = -1 if hx < sx else 1  # spikes on the outer edge
    for t in (0.35, 0.7):
        A.set(ex + (hx - ex) * t + out * 2.8, ey + (hy - ey) * t, "S")
    A.rows(round(hy) - 1, round(hx) - 1, ["BCB", "ABB", " A "] if lit else ["BCB", "BBA", " A "])
    done, A.record = A.record, None
    return done


# ---------------------------------------------------------------- arms: the arrow and the bow
ARROW = {
    # shoulder, elbow, hand, and the arrow (angle it points, clockwise from up; how far its head
    # reaches past the hand)
    "rest": ((17, 17), (13, 22), (12, 27), 262, 7),
}

BOW = {
    # shoulder, elbow, the bow hand (the grip), the upper limb's direction (degrees clockwise
    # from straight up), the bow's half length, its draw (how far the string is pulled back,
    # 0 at rest)
    "rest": ((30, 17), (34, 21), (35, 24), 2, 19, 0),
}


def arrow_arm(name, pose):
    shoulder, elbow, (hx, hy), angle, reach = ARROW[pose]
    A = U.canvas()
    dx, dy = toward(angle)
    A.record = set()
    for i in range(-3, reach + 1):            # the shaft, through the fist
        A.set(hx + dx * i, hy + dy * i, "M")
    tx, ty = hx + dx * (reach + 1), hy + dy * (reach + 1)
    px, py = -dy, dx
    A.set(tx, ty, "S")                         # the head, a barbed bone point
    A.set(tx + dx, ty + dy, "S")
    A.set(tx - dx + px, ty - dy + py, "S")
    A.set(tx - dx - px, ty - dy - py, "S")
    fx, fy = hx - dx * 3, hy - dy * 3          # the fletching
    for i in range(3):
        A.set(fx - dx * i + px, fy - dy * i + py, "E")
        A.set(fx - dx * i - px, fy - dy * i - py, "E")
    shaft, A.record = A.record, None
    done = arm(A, shoulder, elbow, (hx, hy), lit=True)
    A.outline(only=done)
    A.ring(shaft)
    return U.save(A, name)


def bow_arm(name, pose):
    shoulder, elbow, (gx, gy), angle, half, draw = BOW[pose]
    ax, ay = toward(angle)          # along the bow, toward the upper tip
    fx, fy = toward(angle + 90)     # across it, away from him: the bow's back
    A = U.canvas()

    def limb(s):
        """The bow's centerline at s (-1 lower tip, 1 upper tip): bowed away from him, the
        tips flicking forward again (a recurve)."""
        o = 4.5 * (1 - s * s) + 2.0 * max(0.0, abs(s) - 0.8) / 0.2 - 2.2
        return gx + ax * s * half + fx * o, gy + ay * s * half + fy * o

    # the string, from tip to tip, pulled back by `draw` at its middle
    (t0x, t0y), (t1x, t1y) = limb(-1), limb(1)
    mx, my = (t0x + t1x) / 2 - fx * draw, (t0y + t1y) / 2 - fy * draw
    for (px, py), (qx, qy) in (((t0x, t0y), (mx, my)), ((mx, my), (t1x, t1y))):
        n = round(max(abs(qx - px), abs(qy - py)))
        for i in range(n + 1):
            A.set(px + (qx - px) * i / n, py + (qy - py) * i / n, "S")
    A.record = set()
    steps = 100
    for i in range(steps + 1):
        s = -1 + 2 * i / steps
        x, y = limb(s)
        r = 1.0 if abs(s) < 0.12 else (0.7 if abs(s) < 0.8 else 0.3)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if math.hypot(dx, dy) <= r + 0.2:
                    side = dx * fx + dy * fy
                    A.set(x + dx, y + dy, "L" if abs(s) < 0.12 else ("N" if side < 0.2 else "M"))
    for s in (-0.66, -0.42, 0.42, 0.66):  # barbs along the back of each limb
        x, y = limb(s)
        lean = -ax if s > 0 else ax       # raked toward the grip
        A.set(x + fx * 1.6 + lean * 0.6, y + fy * 1.6 + lean * 0.6, "L")
        A.set(x + fx * 2.6 + lean * 1.4, y + fy * 2.6 + lean * 1.4, "S")
    bow, A.record = A.record, None
    done = arm(A, shoulder, elbow, (gx, gy), lit=False)
    A.outline(only=done)
    A.ring(bow)
    return U.save(A, name)


# ---------------------------------------------------------------- draw the parts
quiver("quiver")
hair("hair")
legs("legs")
torso("torso")
ear("ear")
arrow_arm("arrow_rest", "rest")
bow_arm("arm_rest", "rest")


def frame(name, duration, pose="rest", legs_part="legs", shift=(0, 0)):
    """shift moves everything above the legs: the body's bob and lean."""
    sx, sy = shift
    layers = [U.layer(p, sx, sy) for p in ("quiver", "hair")]
    layers.append(U.layer(legs_part))
    layers += [U.layer(p, sx, sy) for p in ("torso", "ear", f"arrow_{pose}", f"arm_{pose}")]
    return {"name": name, "duration": duration, "layers": layers}


U.write([frame("idle_0", 400)], [("idle", "idle_0", "idle_0")])
