# Draws the Feral's bear form (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this
# file. Run it with `python3 sprites/bear/draw.py`, then `npm run sprites`.
#
# The tank form, after the designer's reference (2026-12-11): a huge shaggy bear stalking on all
# fours, side-on and facing right, the shoulders humped high, the head carried low, one front paw
# lifted mid-stride with its long claws curving down. Dark brown-black fur with a pale rim light
# on the left, and the Feral's mark on it: eyes that glow green and leaf-green vines wound over
# its shoulders.
#
# Drawn in cell coordinates (48×48, feet at y 43, anchor [24, 46]).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from beast import ellipse  # noqa: E402
from pixel import Unit, capsule  # noqa: E402

PALETTE = {
    "k": "#120d12",  # outline
    "a": "#221820",  # fur: deep
    "b": "#382a30",  #      dark
    "c": "#554238",  #      base
    "d": "#7c6a52",  #      rim light
    "m": "#aa9c7c",  #      brightest rim
    "r": "#5c1c2a",  # the mouth
    "S": "#ece0c4",  # fangs, claws
    "g": "#1e4a2c",  # leaf: dark
    "f": "#3e8a3c",  #       base
    "e": "#86c45c",  #       light
    "V": "#b6ff7a",  # glowing eyes
}

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE, pad_right=8)


def fur(u, v):
    """Fur lit from the upper left: a pale rim on the left edge and the top, dark below."""
    if v < -0.78:
        return "d"
    if u < -0.8:
        return "m" if v < 0 else "d"
    if u < -0.55 or v < -0.45:
        return "c"
    return "b" if u + v < 0.8 else "a"


def shade_fur(dark):
    """Fur for a far-side limb: all in shadow."""
    return lambda u, v: "a" if v > 0 or u > 0 else "b"


def body(name, bob=0):
    B = U.canvas()
    ellipse(B, 21, 27 + bob, 14, 8.5, fur)         # the long barrel
    ellipse(B, 12, 29 + bob, 8, 8, fur)            # the heavy hindquarters
    ellipse(B, 30, 22 + bob, 9.5, 8.5, fur)        # the great hump over the shoulders
    capsule(B, 7, 25 + bob, 2, 23 + bob, 1.9, lambda t, s: "c" if s < 0.5 else "b")  # a small tail, cocked up
    B.outline()
    for x, y in ((14, 21), (18, 19), (23, 16), (28, 13), (33, 14), (37, 18)):  # shaggy tufts
        B.set(x, y + bob, "d")
        B.set(x + 1, y + 1 + bob, "c")
    for x, y in ((12, 24), (17, 27), (24, 31), (28, 28)):                       # fur streaks
        B.set(x, y + bob, "c")
        B.set(x + 1, y + bob, "c")
    for i in range(11):                            # vines wound over the shoulders
        B.set(25 + i * 1.0, 13 + i * 1.0 + bob, "f" if i % 2 == 0 else "g")
        B.set(25 + i * 1.0, 14 + i * 1.0 + bob, "e" if i % 3 == 0 else "g")
    return U.save(B, name)


def head(name, bob=0):
    H = U.canvas()
    # a broad head carried low, the snout thrust forward, the ears pricked
    ellipse(H, 38, 26 + bob, 6.2, 5.2, fur)
    ellipse(H, 43, 29 + bob, 4.2, 3.2, lambda u, v: "d" if v < 0 else "c")  # the muzzle
    ellipse(H, 35, 20 + bob, 2.2, 2.6, fur)                                  # the near ear
    ellipse(H, 40, 20 + bob, 1.8, 2.2, lambda u, v: "b")                     # the far ear
    H.outline()
    H.set(46, 28 + bob, "k")                                                  # the nose
    H.set(46, 29 + bob, "k")
    H.set(40, 25 + bob, "V")                                                  # the glowing eye
    H.set(41, 25 + bob, "V")
    H.set(39, 24 + bob, "k")                                                  # a heavy brow
    H.set(40, 24 + bob, "k")
    H.set(41, 24 + bob, "k")
    for x in (42, 44):                                                        # teeth at the lip
        H.set(x, 32 + bob, "S")
    return U.save(H, name)


FRONT = {
    # shoulder, elbow, wrist, the paw's centre, and the claws (x, y)
    "up": ((31, 27), (35, 34), (39, 38), (40, 39), [(38, 41), (40, 42), (42, 41), (38, 42), (41, 43), (43, 42)]),
    "plant": ((30, 27), (32, 35), (32, 41), (33.5, 42), [(37, 43), (39, 43), (41, 43)]),
    "fwd": ((31, 27), (36, 35), (38, 41), (39.5, 42), [(43, 43), (45, 43), (47, 43)]),
    "back": ((30, 27), (27, 35), (26, 41), (27.5, 42), [(31, 43), (33, 43), (35, 43)]),
    # the side swipe: the arm cocked back and up behind the shoulder, swept forward across at
    # chest height, then reaching out with the claws spread
    "cock": ((31, 26), (27, 19), (21, 21), (19.5, 22), [(15, 21), (16, 23), (15, 25)]),
    "sweep": ((31, 27), (34, 33), (39, 33), (41, 33), [(44, 31), (45, 33), (44, 35)]),
    "reach": ((31, 27), (35, 34), (42, 32), (44, 32), [(47, 30), (48, 32), (47, 34)]),
    "guard": ((31, 27), (36, 32), (42, 29), (43.5, 28.5), [(46, 27), (47, 29), (46, 31)]),
}


def front_leg(name, pose, near):
    """A foreleg in a pose: the arm to the elbow, the forearm to the wrist, a broad paw, claws."""
    shoulder, elbow, wrist, paw, claws = FRONT[pose]
    L = U.canvas()
    lit, dark = ("d", "c") if near else ("b", "a")
    capsule(L, *shoulder, *elbow, 4.2, lambda t, s: lit if s < 0.6 else dark)
    capsule(L, *elbow, *wrist, 3.5, lambda t, s: lit if s < 0.5 else dark)
    ellipse(L, paw[0], paw[1], 4.0, 2.7, lambda u, v: lit if v < 0 else dark)
    L.outline()
    for x, y in claws:
        L.set(x, y, "S")
    return U.save(L, name)


HIND = {
    "plant": {True: ((12, 29), (15, 36), (11, 41)), False: ((18, 30), (21, 36), (18, 41))},
    "lift": {True: ((12, 29), (16, 34), (14, 38)), False: ((18, 30), (22, 34), (20, 38))},
}


def hind_leg(name, pose, near):
    """A hind leg, slightly bent: the thigh swings forward to the knee, the shin back to the heel,
    the broad paw flat on the ground (or lifted)."""
    hip, knee, heel = HIND[pose][near]
    color = "c" if near else "a"
    L = U.canvas()
    capsule(L, hip[0], hip[1], knee[0], knee[1], 4.2, lambda t, s: color)
    capsule(L, knee[0], knee[1], heel[0], heel[1], 3.3, lambda t, s: color)
    py = heel[1] + 1
    ellipse(L, heel[0] + 1.5, py, 4.4, 2.0, lambda u, v: color)
    L.outline()
    for dx in (3, 5, 7):
        L.set(heel[0] + dx - 1, py + 1, "S")
    return U.save(L, name)


def smear(name):
    """The swipe's trail: three long, curved streaks swept through the air behind the paw, from
    out by his shoulder to the claws, brightening toward them."""
    px = []
    for y0 in (27, 31, 35):
        for x in range(28, 46):
            t = (x - 28) / 17.0
            y = y0 - round(t * t * 3)
            if (x + y0) % 4 == 3 and t < 0.5:
                continue
            px.append((x, y, "S" if t > 0.5 else "e"))
    return U.overlay(name, px)


body("body")
head("head")
for pose in FRONT:
    front_leg(f"front_near_{pose}", pose, True)
for pose in ("up", "plant", "fwd", "back", "guard"):
    front_leg(f"front_far_{pose}", pose, False)
for pose in HIND:
    hind_leg(f"hind_near_{pose}", pose, True)
    hind_leg(f"hind_far_{pose}", pose, False)
U.overlay("eyes_hot", [(39, 25, "V"), (40, 25, "V"), (41, 25, "V"), (42, 25, "V"), (40, 26, "V"), (41, 26, "V"),
                       (40, 24, "V"), (41, 24, "V")])
smear("smear")


def frame(name, duration, nf="up", ff="plant", nr="plant", fr="plant", shift=(0, 0), head_shift=(0, 0),
          dx=0, hot=False, extra=(), far_over=False, under=()):
    """shift moves the body (a breath, a bob, a recoil), head_shift the head on top of that, dx
    the whole bear (a lunge). The head sits 2 px up from where its part is drawn."""
    sx, sy = shift
    hx, hy = head_shift
    layers = []
    far_front = U.layer(f"front_far_{ff}", dx)
    if not far_over:
        layers.append(far_front)
    layers += [U.layer(f"hind_far_{fr}", dx), U.layer("body", sx + dx, sy),
               U.layer(f"hind_near_{nr}", dx)]
    layers.append(U.layer("head", sx + hx + dx, sy + hy - 2))
    if hot:
        layers.append(U.layer("eyes_hot", sx + hx + dx, sy + hy - 2))
    if far_over:
        layers.append(far_front)
    layers += [U.layer(p) for p in under]
    layers.append(U.layer(f"front_near_{nf}", dx))
    layers += [U.layer(p) for p in extra]
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [
    # idle: a slow breath, 1 px, the eyes flaring on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1), head_shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1), head_shift=(0, 1), hot=True),
    # walk: a lumbering gait, the paws swapping, the weight rolling from side to side
    frame("walk_0", 180, nf="up", ff="plant", nr="plant", fr="lift"),
    frame("walk_1", 180, nf="fwd", ff="back", nr="lift", fr="plant", shift=(0, -1), head_shift=(0, -1)),
    frame("walk_2", 180, nf="plant", ff="up", nr="plant", fr="plant"),
    frame("walk_3", 180, nf="back", ff="fwd", nr="plant", fr="lift", shift=(0, -1), head_shift=(0, -1)),
    # attack: rears back with a paw cocked behind the shoulder (shaking, the eyes flaring), then
    # sweeps it forward across at chest height, claws spread, claw marks flashing in the air
    frame("attack_0", 160, nf="cock", shift=(-1, 1), head_shift=(-1, 1)),
    frame("attack_1", 220, nf="cock", shift=(-1, 1), head_shift=(-1, 1), hot=True),
    frame("attack_2", 90, nf="cock", shift=(-1, 2), head_shift=(-1, 1), hot=True),
    frame("attack_3", 220, nf="cock", shift=(-1, 1), head_shift=(-1, 1), hot=True),
    frame("attack_4", 60, nf="sweep", hot=True, shift=(-1, 0), head_shift=(0, -1)),
    frame("attack_5", 260, nf="reach", hot=True, shift=(-1, 0), head_shift=(0, -2), extra=["smear"]),
    frame("attack_6", 200, nf="plant", dx=1, shift=(0, 0)),
    # hit: rocked back, the head thrown up
    frame("hit_0", 300, nf="plant", shift=(-1, 1), head_shift=(-1, -2)),
    # guard: crouched, the head tucked low behind both forearms raised across the face
    frame("guard_0", 400, nf="guard", ff="guard", shift=(0, 2), head_shift=(1, 3), far_over=True),
]
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]
# Where the swipe lands.
U.write(FRAMES, TAGS, {"attack": "attack_5"})
