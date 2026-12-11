# Draws the Feral with his Claws (docs/SPRITES.md): writes parts/*.txt and sprite.json next to
# this file. Run it with `python3 sprites/feral-claws/draw.py`, then `npm run sprites`.
#
# The same man as sprites/feral (same palette and gear), but hunched forward on all fours like a
# predator (designer, 2026-12-11): the spine arched, the head low and forward, his hands down
# and their claws out, the back legs coiled to spring. The claw-ready stance is his idle too.
#
# Drawn in cell coordinates (48 wide plus 6 on the right for the claws; feet at y 43, anchor
# [24, 46]).
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pixel import Unit, capsule, shade  # noqa: E402

PALETTE = {
    "k": "#16121a", "A": "#552f1f", "B": "#8a5233", "C": "#bd7b48",
    "H": "#1d1722", "I": "#3f3350", "g": "#1e4a2c", "f": "#3e8a3c", "e": "#86c45c",
    "L": "#3a2418", "M": "#6b4228", "N": "#a0683a", "D": "#8c8068", "S": "#f0e6c8",
    "V": "#b6ff7a",
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE, pad_right=6)


def limb(cv, pts, radii, color):
    for (ax, ay), (bx, by), r in zip(pts, pts[1:], radii):
        capsule(cv, ax, ay, bx, by, r, color)


def top_lit(a, b, c):
    """Lit from above: `side` is positive above a limb that runs to the right."""
    return lambda t, s: shade(-s, ((-0.7, a), (0.9, b), (9, c)))


# ---------------------------------------------------------------- the mantle
def mantle(name):
    C = U.canvas()
    # leaves streaming back from his shoulders, tapering to a point that lifts in the wind
    for x in range(2, 30):
        centre = 27 + (x - 13) * 0.33 - 2 - (28 - x) * 0.12
        half = 1.2 + (x - 2) * 0.17
        for y in range(round(centre - half), round(centre + half) + 1):
            if y > centre + half - 1.2 and (x + y) % 3 == 0:
                continue  # a ragged lower edge
            scale = ((x + 2 * (y // 3)) % 4, y % 3)
            C.set(x, y, "e" if scale[1] == 0 and scale[0] in (1, 2) else ("f" if (x + y) % 3 else "g"))
    C.outline()
    return U.save(C, name)


# ---------------------------------------------------------------- legs and arms
def hind_leg(name, hip, knee, foot, lit):
    L = U.canvas()
    L.record = set()
    col = top_lit("f" if lit else "g", "g", "g")
    limb(L, [hip, knee, foot], [2.6, 1.9], col)
    kx, ky = knee
    capsule(L, kx + (foot[0] - kx) * 0.25, ky + (foot[1] - ky) * 0.25 - 2,
            kx + (foot[0] - kx) * 0.6, ky + (foot[1] - ky) * 0.6 - 2, 2.1,
            lambda t, s: "D" if s > 0 else "M")  # a shin wrap
    fx, fy = foot
    for dx in range(-2, 5):  # the boot, flat, toes forward, ready to spring
        L.set(fx + dx, fy, "N" if dx < 1 else "M")
        L.set(fx + dx, fy + 1, "L")
    L.set(fx - 3, fy - 1, "M")
    L.outline()
    return U.save(L, name)


def front_arm(name, shoulder, elbow, hand, lit):
    A = U.canvas()
    A.record = set()
    limb(A, [shoulder, elbow, hand], [2.6, 2.0], top_lit("C" if lit else "B", "B", "A"))
    capsule(A, elbow[0] + (hand[0] - elbow[0]) * 0.2, elbow[1] + (hand[1] - elbow[1]) * 0.2,
            hand[0], hand[1] - 1, 2.2,
            lambda t, s: "f" if int(t * 9) % 3 == 0 else ("M" if s > 0 else "L"))  # a vine bracer
    hx, hy = hand
    A.rows(round(hy) - 1, round(hx) - 2, ["BCCCCB", "ABABAB"])  # the hand, fingers spread
    done, A.record = A.record, None
    A.outline(only=done)
    A.record = set()
    # short claws on the fingertips, bone, curving down into the ground
    for x, y, c in ((hx + 4, hy - 1, "S"), (hx + 5, hy, "S"), (hx + 5, hy + 1, "D"),
                    (hx + 1, hy + 1, "S"), (hx + 2, hy + 2, "D")):
        A.set(x, y, c)
    claws, A.record = A.record, None
    A.ring(claws)
    return U.save(A, name)


# ---------------------------------------------------------------- body and head
def body(name):
    B = U.canvas()
    B.record = set()
    # the arched spine and ribs, from the hips up to the shoulders
    limb(B, [(14, 28), (21, 29), (28, 33)], [4.4, 4.8], top_lit("M", "L", "L"))
    for i in range(10):  # a sash of leaves along the flank
        for d in range(3):
            B.set(15 + i * 1.3, 29 + i * 0.4 + d, ("e", "f", "g")[d])
    # the bark pauldron humped over the shoulders
    B.rows(25, 22, ["  DDDD  ", " DDMDDD ", "DDMDDMDD", " DMMMMD "])
    done, B.record = B.record, None
    B.outline()
    return U.save(B, name)


HEAD = [  # low, thrust forward, looking along the ground at its prey
    "   kkkkkk   ",
    "  kHIHHIHk  ",
    " kHIHHHHHHk ",
    " kHHHBBBBBBk",
    " kHHBkkBBBBk",
    " kHHBBCBVBCk",
    "  kHBBCCCCCCk",
    "  kBBCCCCCkk ",
    "   kkBBBBBk  ",
    "     kkkk    ",
]


def head(name):
    H = U.canvas()
    H.rows(27, 30, HEAD)
    for i in range(7):  # the thorn circlet
        H.set(31 + i, 28, "M" if i % 2 else "L")
    H.set(32, 27, "e")
    H.set(36, 27, "e")
    H.outline()
    return U.save(H, name)


def smear(name):
    """Three claw rakes in the air in front of him, sweeping down and forward from the raised
    hand to where it lands, each starting thin and broken."""
    px = []
    for r, start, end in ((5, 55, 150), (7, 48, 152), (9, 42, 145)):
        n = end - start
        for i in range(n + 1):
            ang = math.radians(start + i)  # clockwise from straight up
            x, y = 36 + math.sin(ang) * r, 31 - math.cos(ang) * r
            if i < 0.3 * n and i % 2:
                continue  # the rake starts thin and broken
            px.append((round(x), round(y), "S"))
    return U.overlay(name, px)


mantle("mantle")
hind_leg("leg_far", (11, 28), (19, 35), (12, 43), False)
hind_leg("leg_near", (15, 29), (23, 36), (17, 43), True)
# the prowl: hind feet swap ends, passing under him in between
hind_leg("leg_far_fwd", (11, 28), (20, 35), (21, 43), False)
hind_leg("leg_far_back", (11, 28), (17, 35), (6, 43), False)
hind_leg("leg_far_mid", (11, 28), (19, 34), (16, 40), False)
hind_leg("leg_near_fwd", (15, 29), (25, 36), (25, 43), True)
hind_leg("leg_near_back", (15, 29), (21, 36), (10, 43), True)
hind_leg("leg_near_mid", (15, 29), (24, 35), (21, 40), True)
body("body")
head("head")
REST_FAR, REST_NEAR = ((29, 34), (24, 37), (32, 42)), ((31, 34), (26, 38), (36, 42))
front_arm("arm_far", *REST_FAR, False)
front_arm("arm_near", *REST_NEAR, True)
front_arm("arm_far_reach", (29, 34), (26, 36), (38, 39), False)
front_arm("arm_near_reach", (31, 34), (28, 36), (40, 39), True)
front_arm("arm_far_back", (29, 34), (24, 38), (27, 42), False)
front_arm("arm_near_back", (31, 34), (26, 39), (30, 42), True)
front_arm("arm_far_mid", (29, 34), (25, 37), (33, 41), False)
front_arm("arm_near_mid", (31, 34), (27, 38), (35, 41), True)
front_arm("arm_near_up", (31, 34), (35, 29), (40, 25), True)
front_arm("arm_near_down", (31, 34), (36, 37), (41, 41), True)
front_arm("arm_far_guard", (29, 34), (34, 37), (37, 31), False)
front_arm("arm_near_guard", (31, 34), (36, 36), (39, 29), True)
U.overlay("eyes_hot", [(38, 31, "V"), (39, 31, "V")])
smear("smear")


def frame(name, duration, shift=(0, 0), hot=False, legs=("leg_far", "leg_near"), arms=("arm_far", "arm_near"),
          body_dx=0, lift=0, extra=()):
    """shift moves the body and head (a breath, a coil, a recoil); body_dx moves everything,
    legs and arms too, for the lunge; lift raises it all off the ground."""
    sx, sy = shift
    dx, dy = body_dx, -lift
    layers = [U.layer("mantle", sx + dx, sy + dy), U.layer(arms[0], dx, dy), U.layer(legs[0], dx, dy)]
    layers += [U.layer("body", sx + dx, sy + dy), U.layer(legs[1], dx, dy)]
    layers += [U.layer(p, sx + dx, sy + dy) for p in ("head",) + (("eyes_hot",) if hot else ())]
    layers += [U.layer(arms[1], dx, dy)] + [U.layer(p, dx, dy) for p in extra]
    return {"name": name, "duration": duration, "layers": layers}


COIL = (-1, 2)
FRAMES = [
    # idle: a slow breath, 1 px, the eyes flaring on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1), hot=True),
    # walk: a prowl, hands and hind feet swapping ends, the body bobbing
    frame("walk_0", 160, legs=("leg_far_back", "leg_near_fwd"), arms=("arm_far_back", "arm_near_reach")),
    frame("walk_1", 160, legs=("leg_far_mid", "leg_near_back"), arms=("arm_far_mid", "arm_near_mid"),
          shift=(0, -1)),
    frame("walk_2", 160, legs=("leg_far_fwd", "leg_near_back"), arms=("arm_far_reach", "arm_near_back")),
    frame("walk_3", 160, legs=("leg_far_back", "leg_near_mid"), arms=("arm_far_mid", "arm_near_mid"),
          shift=(0, -1)),
    # attack: coils lower (shaking, the eyes flaring), springs forward with a raking slash, the
    # arc flashing where it lands, then settles back
    frame("attack_0", 160, shift=COIL),
    frame("attack_1", 220, shift=COIL, hot=True),
    frame("attack_2", 90, shift=(-1, 3), hot=True),
    frame("attack_3", 220, shift=COIL, hot=True),
    frame("attack_4", 60, hot=True, body_dx=4, lift=2, arms=("arm_far", "arm_near_up")),
    frame("attack_5", 260, hot=True, body_dx=6, lift=1, arms=("arm_far_reach", "arm_near_down"),
          extra=["smear"]),
    frame("attack_6", 200, body_dx=2, shift=(0, 1)),
    # hit: knocked back, the head thrown up
    frame("hit_0", 300, shift=(-2, -1)),
    # guard: curled tight, both forearms raised across his face
    frame("guard_0", 400, shift=COIL, arms=("arm_far_guard", "arm_near_guard")),
]
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]
# Where the slash lands.
U.write(FRAMES, TAGS, {"attack": "attack_5"})
