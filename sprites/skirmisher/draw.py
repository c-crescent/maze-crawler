# Draws the Skirmisher (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/skirmisher/draw.py`, then `npm run sprites`. Edit here and rerun
# rather than hand-editing a generated grid.
#
# The design follows the Skirmisher's token art (public/art/units/skirmisher.png): a gaunt,
# grey-green elf with long black hair tied up in a topknot, a black mask across the eyes with
# one glowing yellow eye showing, long pointed ears, a long olive leather coat, studded and
# spiked leather bracers, and a dark recurve bow with barbs along its back.
#
# The pose follows the designer's reference (2026-12-11): nearly facing us, standing straight up,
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
    "W": "#fff6c8",  # glow core: the eyes flaring, the arrow's streak
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE)


# ---------------------------------------------------------------- legs
def legs(name, near=(0, 0), far=(0, 0), crouch=0):
    """Straight, parallel legs, dark trousers and knee-high boots. near/far: (foot shift,
    foot lift). crouch: hips this much lower, knees out."""
    L = U.canvas()
    top = 29 + crouch

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            bend = math.sin(t * math.pi) * crouch * (-0.8 if lit else 0.8)
            l = round(hip[0] + (foot[0] - hip[0]) * t + bend)
            r = round(hip[1] + (foot[1] - hip[1]) * t + bend)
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
    leg((18, 22), (18 + near[0], 22 + near[0]), ny, True)
    leg((25, 29), (25 + far[0], 29 + far[0]), fy, False)
    L.rows(ny + 1, 17 + near[0], ["NMMMMM", "MMLLLL"])
    L.rows(fy + 1, 25 + far[0], ["MMMMLL", "LLLLLL"])
    L.outline()
    return U.save(L, name)


# ---------------------------------------------------------------- body: coat, head, hair
def torso(name):
    B = U.canvas()
    # the coat, nearly facing us, lit from the left: the chest narrowing to a belted waist, then
    # skirts split at the front with the legs between them
    rows = {y: (17 + (y - 17) // 4, 30 - (y - 17) // 4) for y in range(17, 27)}
    for y in range(27, 38):
        rows[y] = (19 - (y - 27) // 5, 28 + (y - 27) // 5)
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
    B.rows(1, 18, [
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
        for x in range(18, 29):
            if x in (18, 19, 27, 28) or y < 14:
                H.set(x, y, "I" if (x + y) % 5 == 0 else "H")
    H.outline()
    return U.save(H, name)


def ear(name):
    """The long pointed ear, sweeping up and back from the side of his head."""
    E = U.canvas()
    E.record = set()
    E.rows(4, 13, [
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
    # drawing: the hand at the string, the arrow pointing at the target through the bow
    "nock": ((17, 17), (22, 23), (33, 21), 90, 9),
    "draw": ((17, 17), (19, 23), (27, 21), 90, 15),
    "loosed": ((17, 17), (16, 22), (22, 17), None, 0),     # flung back, the arrow gone
    "flinch": ((17, 18), (14, 22), (14, 26), 250, 6),      # knocked back, the arrow askew
    "cover": ((17, 17), (14, 18), (21, 12), 300, 5),       # the bracer up across his face
}

BOW = {
    # shoulder, elbow, the bow hand (the grip), the upper limb's direction (degrees clockwise
    # from straight up), the bow's half length, its draw (how far the string is pulled back,
    # 0 at rest)
    "rest": ((30, 17), (34, 21), (35, 24), 2, 19, 0),
    "sway": ((30, 17), (34, 21), (35, 25), 5, 19, 0),       # walking
    # raised and held out at arm's length toward the target, drawn back by the string hand
    "nock": ((30, 17), (35, 19), (39, 21), 0, 19, 5),
    "draw": ((30, 17), (35, 19), (39, 21), 0, 19, 12),
    "loosed": ((30, 17), (35, 19), (39, 21), 0, 19, 0),
    "recover": ((30, 17), (34, 20), (37, 23), 2, 19, 0),
    "flinch": ((30, 18), (33, 22), (33, 26), 352, 19, 0),
    "guard": ((30, 18), (32, 23), (30, 24), 30, 19, 0),   # held slanted across his front
}


def arrow_arm(name, pose):
    shoulder, elbow, (hx, hy), angle, reach = ARROW[pose]
    A = U.canvas()
    dx, dy = toward(angle or 0)
    A.record = set()
    if angle is None:                          # empty hand: just the arm
        done = arm(A, shoulder, elbow, (hx, hy), lit=True)
        A.outline(only=done)
        return U.save(A, name)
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
        o = (4.5 + draw * 0.12) * (1 - s * s) + 2.0 * max(0.0, abs(s) - 0.8) / 0.2 - 2.2
        return gx + ax * s * half + fx * o, gy + ay * s * half + fy * o

    # the string, from tip to tip, pulled back by `draw` at its middle: a part of its own, so it
    # can pass in front of the drawing arm while he shoots
    St = U.canvas()
    (t0x, t0y), (t1x, t1y) = limb(-1), limb(1)
    mx, my = (t0x + t1x) / 2 - fx * draw, (t0y + t1y) / 2 - fy * draw
    for (px, py), (qx, qy) in (((t0x, t0y), (mx, my)), ((mx, my), (t1x, t1y))):
        n = round(max(abs(qx - px), abs(qy - py)))
        for i in range(n + 1):
            St.set(px + (qx - px) * i / n, py + (qy - py) * i / n, "S")
    U.save(St, f"string_{pose}")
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


# ---------------------------------------------------------------- effects
def streak(name, y, x0, x1):
    """The loosed arrow, gone too fast to see: speed lines where it flew."""
    px = []
    for dy, c, a in ((0, "W", 0), (-1, "S", 3), (1, "S", 2)):
        for x in range(x0 + a, x1 + 1):
            if (x + dy) % 6 != 5:
                px.append((x, y + dy, c))
    return U.overlay(name, px)


# ---------------------------------------------------------------- draw the parts
quiver("quiver")
hair("hair")
legs("legs")
legs("legs_lift_near", near=(1, 2))
legs("legs_lift_far", far=(1, 2))
legs("legs_brace", near=(-1, 0))
legs("legs_crouch", near=(-1, 0), far=(1, 0), crouch=2)
torso("torso")
ear("ear")
U.overlay("eyes_hot", [(22, 9, "W"), (25, 9, "W")])
for pose in ARROW:
    arrow_arm(f"arrow_{pose}", pose)
for pose in BOW:
    bow_arm(f"arm_{pose}", pose)
streak("streak", 21, 41, 47)
streak("streak_far", 21, 44, 47)


def frame(name, duration, arrow="rest", bow="rest", legs_part="legs", shift=(0, 0),
          hot=False, extra=()):
    """shift moves everything above the legs: the body's bob and lean. At rest the string is
    behind the bow; while he shoots, the drawing arm and its arrow come in front of the bow,
    and the string in front of them."""
    sx, sy = shift
    layers = [U.layer(p, sx, sy) for p in ("quiver", "hair")]
    layers.append(U.layer(legs_part))
    if arrow in ("nock", "draw", "loosed"):
        arms = [f"arm_{bow}", f"arrow_{arrow}", f"string_{bow}"]
    else:
        arms = [f"arrow_{arrow}", f"string_{bow}", f"arm_{bow}"]
    body = ["torso", "ear"] + (["eyes_hot"] if hot else []) + arms + list(extra)
    layers += [U.layer(p, sx, sy) for p in body]
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [
    # idle: a slow breath, 1 px, the eyes flaring on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1), hot=True),
    # walk: a light step, each foot lifting in turn, the bow swaying
    frame("walk_0", 160, legs_part="legs_lift_near"),
    frame("walk_1", 160, bow="sway", shift=(0, 1)),
    frame("walk_2", 160, legs_part="legs_lift_far"),
    frame("walk_3", 160, bow="sway", shift=(0, 1)),
    # attack: the bow raised and the arrow nocked, drawn to the full and held (shaking 1 px,
    # the eyes flaring), loosed with a snap, the hand flung back, then the bow lowered
    frame("attack_0", 160, arrow="nock", bow="nock"),
    frame("attack_1", 220, arrow="draw", bow="draw", hot=True),
    frame("attack_2", 90, arrow="draw", bow="draw", shift=(0, 1), hot=True),
    frame("attack_3", 220, arrow="draw", bow="draw", hot=True),
    frame("attack_4", 60, arrow="loosed", bow="loosed", shift=(-1, 0), extra=["streak"]),
    frame("attack_5", 260, arrow="loosed", bow="loosed", shift=(-1, 0), extra=["streak_far"]),
    frame("attack_6", 200, bow="recover"),
    # hit: rocked back, the arrow knocked askew
    frame("hit_0", 300, arrow="flinch", bow="flinch", legs_part="legs_brace", shift=(-2, 1)),
    # guard: crouched, the bracer raised across his face, the bow slanted in front
    frame("guard_0", 400, arrow="cover", bow="guard", legs_part="legs_crouch", shift=(0, 2)),
]
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]
# Where the arrow lands: just after the loose (the board shows no arrow in flight).
U.write(FRAMES, TAGS, {"attack": "attack_5"})
