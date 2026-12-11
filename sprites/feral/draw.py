# Draws the Feral (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/feral/draw.py`, then `npm run sprites`. Edit here and rerun
# rather than hand-editing a generated grid.
#
# The design (designer, 2026-12-11; the token art is temporary): a dark-skinned young man who
# wields the powers of a druid, shaped by nature's wrath and sworn as its protector. Short dark
# coils with a crown of thorn twigs, eyes that glow green, a mantle of overlapping leaves, a
# bark-plated leather jerkin and bark pauldron, bare arms in vine-wrapped bracers, wrapped
# trousers and boots. He fights with a plain wooden bow wrapped in green; the Claws are another
# sprite (feral-claws, hunched forward on all fours).
#
# The bow pose follows the designer's reference picture: a wide lunge, the front knee bent, the
# back leg trailing, the bow held out at arm's length and the string drawn to the cheek.
#
# Drawn in cell coordinates (48 wide plus 10 on the right for the bow and arrow; feet at y 43,
# anchor [24, 46]).
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pixel import Unit, capsule, shade  # noqa: E402

PALETTE = {
    "k": "#16121a",  # outline
    "A": "#552f1f",  # skin: dark
    "B": "#8a5233",  #       base
    "C": "#bd7b48",  #       light
    "H": "#1d1722",  # hair
    "I": "#3f3350",  # hair: sheen
    "g": "#1e4a2c",  # leaf: dark (the trousers too)
    "f": "#3e8a3c",  #       base
    "e": "#86c45c",  #       light (fletching, the grip wrap)
    "L": "#3a2418",  # leather and wood: dark
    "M": "#6b4228",  #                   base
    "N": "#a0683a",  #                   light
    "D": "#8c8068",  # bark plates, bone
    "S": "#f0e6c8",  # the string, the arrowhead
    "V": "#b6ff7a",  # glow: his eyes, the vine's blossoms
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE, pad_right=10)


def fill(cv, rows, color):
    """rows: {y: (left, right)} filled with a color, or a function (x, y, u) -> color."""
    for y, (l, r) in rows.items():
        for x in range(round(l), round(r) + 1):
            u = (x - l) / max(1, r - l)
            cv.set(x, y, color(x, y, u) if callable(color) else color)


def limb(cv, pts, radii, color):
    for (ax, ay), (bx, by), r in zip(pts, pts[1:], radii):
        capsule(cv, ax, ay, bx, by, r, color)


def lit(a, b, c):
    """A color picker lit from the left: light edge, base, dark."""
    return lambda t, s: shade(s, ((-0.7, a), (0.8, b), (9, c)))


# ---------------------------------------------------------------- the mantle
def mantle(name, lunge):
    """Overlapping leaves hanging from his shoulders, streaming back."""
    C = U.canvas()
    if lunge:
        top, bottom, back = 18, 37, 8
        rows = {y: (21 - (y - top) * 0.75, 24) for y in range(top, bottom)}
    else:
        top, bottom, back = 17, 38, 12
        rows = {y: (18 - (y - top) * 0.3, 30 + (y - top) * 0.25) for y in range(top, bottom)}
    for y, (l, r) in rows.items():
        for x in range(round(l), round(r) + 1):
            # leaves overlap in scales: the edge of each scale is a lighter line
            scale = ((x + 2 * (y // 3)) % 4, y % 3)
            c = "e" if scale[1] == 0 and scale[0] in (1, 2) else ("f" if (x + y) % 3 else "g")
            if y > bottom - 4 and (x + y) % 3 == 0:
                continue  # a ragged, pointed hem
            C.set(x, y, c)
    C.outline()
    return U.save(C, name)


# ---------------------------------------------------------------- the head
HEAD_SIDE = [  # turned to look along the arrow, toward the right
    "  kkkkkk    ",
    " kHIHHIHkk  ",
    "kHHIHHHHHHk ",
    "kHHHIHHHHHHk",
    "kHHHBBBBBBHk",
    "kHHBBCCCBBBk",
    " kHBBCCkVBBk",
    " kHBBCCCBBBk",
    "  kHBBCCCCBk",
    "  kHkBCCCk  ",
    "   kkABBAk  ",
    "     kkkk   ",
]


def crown(cv, x0, y0, wide):
    """A circlet of thorn twigs across his brow, with a couple of leaves."""
    for i in range(wide):
        cv.set(x0 + i, y0 + (1 if i % 3 == 0 else 0), "M" if i % 2 else "L")
    cv.set(x0 + 1, y0 - 1, "L")
    cv.set(x0 + wide - 2, y0 - 1, "L")
    cv.set(x0 + 3, y0 - 1, "e")
    cv.set(x0 + wide - 4, y0 - 1, "e")


# ---------------------------------------------------------------- the lunge: the bow drawn
GRIP = (39, 16)       # the bow hand
NOCK = (27, 16)       # the string hand, at his cheek, drawn


def legs_lunge(name, a_foot=(32, 42), b_foot=(9, 42), crouch=0):
    """Two legs from hips at x 27 (a, the front leg, lit) and x 21 (b), each ending in a foot at
    the given (x, y); the knee bends forward when the foot is ahead of the hip and trails when it
    is behind. crouch: hips this much lower."""
    L = U.canvas()
    legs = []
    for hip_x, foot, lit_leg in ((27, a_foot, True), (21, b_foot, False)):
        hip = (hip_x, 31 + crouch)
        mid_x, mid_y = (hip[0] + foot[0]) / 2, (hip[1] + foot[1]) / 2
        ahead = foot[0] > hip_x
        knee = (mid_x + (2.5 if ahead else -0.5), mid_y + (-0.5 if ahead else 1.5) + (crouch // 2))
        legs.append((foot[0], [hip, knee, foot], lit_leg))
    for _, pts, lit_leg in sorted(legs, key=lambda l: l[0]):  # the leg further back first
        limb(L, pts, [2.6, 2.3], lambda t, s, f=lit_leg: shade(s, ((-0.7, "f" if f else "g"), (0.8, "g"), (9, "g"))))
        kx, ky = pts[1]
        for dy in (-1, 0):  # a shin wrap just below the knee
            capsule(L, kx + (pts[2][0] - kx) * 0.3, ky + (pts[2][1] - ky) * 0.3 + dy,
                    kx + (pts[2][0] - kx) * 0.5, ky + (pts[2][1] - ky) * 0.5 + dy, 2.2,
                    lambda t, s: "D" if s < 0.5 else "M")
        fx, fy = pts[2]
        # the boot: the shin's end, then the foot pointing toward the target
        capsule(L, fx - (fx - kx) * 0.15, fy - 3, fx, fy, 2.4, lambda t, s: "M" if s < 0.5 else "L")
        for dx in range(-2, 5):
            L.set(fx + dx, fy + 1, "N" if dx < 1 else "M")
            L.set(fx + dx, fy + 2, "L")
        L.set(fx + 4, fy, "M")
    L.outline()
    return U.save(L, name)


def torso_lunge(name):
    B = U.canvas()
    # the chest turned three-quarters toward us, leaning into the shot: broad shoulders
    # narrowing to the waist
    rows = {y: (17 + (y - 18) * 0.4, 31 - (y - 18) * 0.3) for y in range(18, 31)}
    fill(B, rows, lambda x, y, u: ("N" if u < 0.15 else ("M" if u < 0.7 else "L")) if y % 3 else "L")
    for i in range(11):  # a sash of leaves across the chest
        for d in range(3):
            B.set(20 + i * 0.85, 19 + i * 1.0 + d, ("e", "f", "g")[d])
    for y in range(30, 36):  # the tassets, swinging
        for x in range(round(20 - (y - 30) * 0.4), round(29 + (y - 30) * 0.7)):
            B.set(x, y, "M" if (x + y) % 4 else "L")
    for x in range(21, 28):
        B.set(x, 30, "L")
    B.rows(30, 24, ["DD", "DL"])
    # the bark pauldron on the near (front) shoulder
    B.rows(16, 26, [" DDDD ", "DDMDDD", "DMDDMD", " MMMM "])
    B.outline()
    B.rows(6, 20, HEAD_SIDE)
    B.rows(17, 24, ["kBBk", " kk "])  # the neck
    crown(B, 21, 7, 9)
    B.outline()
    return U.save(B, name)


def string_arm(name, elbow, hand, pulled=True):
    """The string arm, folded back: the elbow behind him, the hand at his cheek (or flung back)."""
    A = U.canvas()
    A.record = set()
    limb(A, [(23, 19), elbow, hand], [2.2, 1.9], lit(*"CBA"))
    capsule(A, elbow[0] + 2, elbow[1], hand[0] - 1, hand[1], 2.0,
            lambda t, s: "f" if int(t * 7) % 3 == 0 else ("M" if s < 0.4 else "L"))
    A.rows(hand[1] - 1, hand[0] - 1, ["BCC", "ABB"])
    done, A.record = A.record, None
    A.outline(only=done)
    return U.save(A, name)


def bow(name, k, nock=None, sway=0):
    """The bow and its string. k: how far the limbs' tips are bent back toward him; nock: where
    the string is pulled to (None: the string hangs straight tip to tip; sway pulls it out)."""
    gx, gy = GRIP
    A = U.canvas()
    tips = []
    A.record = set()
    for i in range(-140, 141):
        s = i / 10 / 14
        x, y = gx - k * s * s, gy + 14 * s
        A.set(x, y, "N")
        A.set(x + 1, y, "M")
        if abs(s) == 1:
            tips.append((x, y))
    for y in range(gy - 3, gy + 4):
        A.set(gx + 1, y, "e" if y % 2 == 0 else "f")
        A.set(gx + 2, y, "f" if y % 2 == 0 else "e")
    wood, A.record = A.record, None
    A.ring(wood)
    St = U.canvas()
    (t0x, t0y), (t1x, t1y) = tips[0], tips[-1]
    mid = nock if nock else (t0x + sway, gy)
    for (px, py), (qx, qy) in (((t0x, t0y), mid), (mid, (t1x, t1y))):
        n = round(max(abs(qx - px), abs(qy - py), 1))
        for i in range(n + 1):
            St.set(px + (qx - px) * i / n, py + (qy - py) * i / n, "S")
    U.save(St, f"string_{name}")
    return U.save(A, f"bow_{name}")


def bow_hand():
    gx, gy = GRIP
    B = U.canvas()
    B.record = set()
    limb(B, [(28, 19), (34, 17.5), (gx, gy)], [2.2, 1.9], lit(*"CBA"))
    capsule(B, 32, 18, gx, gy - 0.5, 2.1,
            lambda t, s: "f" if int(t * 7) % 3 == 0 else ("M" if s < 0.4 else "L"))
    B.rows(gy - 1, gx - 1, ["BCB", "ABB", " A "])
    done, B.record = B.record, None
    B.outline(only=done)
    return U.save(B, "bow_hand")


def arrow(name, nock_x):
    A = U.canvas()
    y = NOCK[1]
    A.record = set()
    for x in range(nock_x + 1, 49):
        A.set(x, y, "M" if x < 47 else "S")
    for x in range(nock_x + 2, nock_x + 6):  # the fletching
        A.set(x, y - 1, "e")
        A.set(x, y + 1, "e")
    A.set(48, y - 1, "S")
    A.set(48, y + 1, "S")
    A.set(49, y, "S")
    shaft, A.record = A.record, None
    A.ring(shaft)
    return U.save(A, name)


def streak(name, x0, x1):
    """The loosed arrow, gone too fast to see: speed lines where it flew."""
    y = NOCK[1]
    px = []
    for dy, c, a in ((0, "S", 0), (-1, "e", 3), (1, "e", 2)):
        for x in range(x0 + a, x1 + 1):
            if (x + dy) % 6 != 5:
                px.append((x, y + dy, c))
    return U.overlay(name, px)


def leaf_ward(name):
    """Guard: a curved wall of leaves swept up in front of him."""
    W = U.canvas()
    for y in range(8, 40):
        t = (y - 8) / 31
        cx = 33 + 5 * math.sin(t * math.pi)
        for x in range(round(cx - 1.5), round(cx + 2)):
            scale = ((x + 2 * (y // 3)) % 4, y % 3)
            W.set(x, y, "e" if scale[1] == 0 and scale[0] in (1, 2) else ("f" if (x + y) % 3 else "g"))
    for y in range(12, 36, 5):  # a few leaves peeling off the wall
        W.set(40, y, "e")
        W.set(41, y + 1, "f")
    W.outline()
    return U.save(W, name)


# ---------------------------------------------------------------- draw the parts
mantle("mantle_lunge", True)
legs_lunge("legs")
# the stride: feet swap ends, passing under him in between (one planted and sliding back, the
# other lifted and swinging forward)
legs_lunge("legs_step_1", a_foot=(21, 42), b_foot=(23, 39))
legs_lunge("legs_step_2", a_foot=(9, 42), b_foot=(32, 42))
legs_lunge("legs_step_3", a_foot=(23, 39), b_foot=(19, 42))
legs_lunge("legs_crouch", crouch=3)
torso_lunge("torso")
U.overlay("eyes_hot", [(26, 12, "V"), (27, 12, "V")])
bow_hand()
bow("drawn", 5.5, NOCK)
bow("tight", 6.5, (25, 16))
bow("loose", 3.0, None)
bow("sway", 3.0, None, sway=2)
string_arm("arm_drawn", (15, 17), NOCK)
string_arm("arm_tight", (13, 17), (25, 16))
string_arm("arm_loosed", (14, 12), (19, 11))   # flung back by the release
string_arm("arm_flinch", (17, 19), (22, 21))   # pulled in when he's hit
arrow("arrow_drawn", NOCK[0])
arrow("arrow_tight", 25)
streak("streak", 41, 57)
streak("streak_far", 49, 57)
leaf_ward("ward")


def frame(name, duration, shift=(0, 0), hot=False, legs="legs", arm="drawn", arrow_part="drawn",
          bow_part="drawn", mantle_part="mantle_lunge", extra=(), body_dx=0):
    """He stands ready to shoot, even at rest: the string always drawn. shift moves everything
    above the legs (a breath, a recoil); body_dx moves the legs too."""
    sx, sy = shift
    layers = [U.layer(mantle_part, sx + body_dx, sy), U.layer(legs, body_dx)]
    parts = ["torso"] + (["eyes_hot"] if hot else []) + [f"arm_{arm}"]
    if arrow_part:
        parts.append(f"arrow_{arrow_part}")
    parts += [f"string_{bow_part}", f"bow_{bow_part}", "bow_hand"] + list(extra)
    layers += [U.layer(p, sx + body_dx, sy) for p in parts]
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [
    # idle: a slow breath, 1 px, the eyes flaring on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1), hot=True),
    # walk: a stalking stride, the feet swapping ends under him, the bow kept drawn
    frame("walk_0", 160),
    frame("walk_1", 160, legs="legs_step_1", shift=(0, -1)),
    frame("walk_2", 160, legs="legs_step_2"),
    frame("walk_3", 160, legs="legs_step_3", shift=(0, -1)),
    # attack: draws tighter, holds (shaking 1 px, the eyes flaring), looses with a snap, the
    # hand flung back and speed lines where the arrow flew, then nocks again
    frame("attack_0", 160, arm="tight", arrow_part="tight", bow_part="tight"),
    frame("attack_1", 220, arm="tight", arrow_part="tight", bow_part="tight", hot=True),
    frame("attack_2", 90, arm="tight", arrow_part="tight", bow_part="tight", hot=True, shift=(0, 1)),
    frame("attack_3", 220, arm="tight", arrow_part="tight", bow_part="tight", hot=True),
    frame("attack_4", 60, arm="loosed", arrow_part=None, bow_part="loose", shift=(-1, 0),
          extra=["streak"], hot=True),
    frame("attack_5", 260, arm="loosed", arrow_part=None, bow_part="sway", shift=(-1, 0),
          extra=["streak_far"]),
    frame("attack_6", 200, arm="drawn", arrow_part=None, bow_part="loose"),
    # hit: rocked back, the string hand pulled in, the arrow gone
    frame("hit_0", 300, arm="flinch", arrow_part=None, bow_part="loose", shift=(-2, 1)),
    # guard: crouched behind a curved wall of leaves swept up in front of him
    frame("guard_0", 400, legs="legs_crouch", arm="flinch", arrow_part=None, bow_part="loose",
          shift=(0, 3), extra=["ward"]),
]
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]
# Where the arrow lands: just after the loose (the board shows no arrow in flight).
U.write(FRAMES, TAGS, {"attack": "attack_5"})
