# Draws the Caster (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/caster/draw.py`, then `npm run sprites`. Edit here and rerun
# rather than hand-editing a generated grid.
#
# The design follows the Caster's token art (public/art/units/caster.png): a skeletal sorcerer,
# a grinning skull deep in a dark peaked hood, spiked dark pauldrons, a purple robe trimmed in
# gold with a glowing amulet on the chest, a rust-red cloak behind, and violet lightning
# crackling at his hands. In the game he fights with a Focus, so his front hand holds an orb.
# The pose matches the Skirmisher's (the designer's reference): nearly facing us, standing
# straight up, the head over the gap between the feet, both arms out from his sides.
#
# Drawn in cell coordinates (48×48, feet at y 44, anchor [24, 46]).
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pixel import Unit, capsule, shade  # noqa: E402

PALETTE = {
    "k": "#141019",  # outline, the eye sockets
    "A": "#7d7564",  # bone: dark
    "B": "#bdb49b",  #       base
    "C": "#e9e2cb",  #       pale
    "H": "#221e2d",  # hood and dark plate: dark
    "I": "#3d3852",  #                      light
    "P": "#3c2156",  # robe: dark
    "Q": "#6b3e8c",  #       light
    "O": "#86642a",  # gold: dark
    "G": "#d4a94c",  #       bright
    "R": "#5a1d20",  # cloak: dark
    "T": "#8f3428",  #        light
    "V": "#7b6dff",  # lightning: violet
    "W": "#eef2ff",  #            white core
}

# Extra columns on the right: the hurled bolt reaches out toward the target.
U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE, pad_right=12)


# ---------------------------------------------------------------- cloak, behind everything
def cloak(name):
    """The cloak hangs from his shoulders behind him, flaring out to the floor."""
    K = U.canvas()
    for y in range(15, 44):
        t = (y - 15) / 28
        l, r = round(16 - t * 4), round(31 + t * 4)
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            c = "T" if u < 0.25 else "R"
            if (x - l) % 5 == 4 and y > 22:
                c = "R" if u < 0.25 else "k"   # folds
            K.set(x, y, c)
    for x in range(10, 38):                    # a ragged hem
        if x % 3 == 0:
            K.set(x, 43, ".")
    K.outline()
    return U.save(K, name)


# ---------------------------------------------------------------- the robe and the feet
def robe(name, near=0, far=0, crouch=0):
    """The long robe over his legs, falling to the floor, and his boots peeking under its hem.
    near/far shift the hem's sides (a step); crouch lowers the waist."""
    R = U.canvas()
    top = 27 + crouch
    for y in range(top, 42):
        t = (y - top) / max(1, 41 - top)
        l, r = round(19 - t * 3 + near * t), round(28 + t * 3 + far * t)
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            c = "Q" if u < 0.3 else ("P" if u < 0.8 else "H")
            if abs(x - 23.5 - (near + far) * t / 2) < 1.0:
                c = "G" if u < 0.5 else "O"    # the gold trim down the front
            if y == 41:
                c = "G" if x % 2 else "O"      # and around the hem
            R.set(x, y, c)
    R.rows(42, 19 + near, ["HHII", "HHHH"])     # boots, toes forward
    R.rows(42, 25 + far, ["IIHH", "HHHH"])
    R.outline()
    return U.save(R, name)


# ---------------------------------------------------------------- body: chest, pauldrons, head
def torso(name):
    B = U.canvas()
    for y in range(17, 28):                    # the chest, the robe's bodice
        l, r = 18 + (y - 17) // 6, 29 - (y - 17) // 6
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            B.set(x, y, "Q" if u < 0.3 else ("P" if u < 0.78 else "H"))
    for y in range(18, 26):                    # gold trim either side of the front
        B.set(22, y, "O")
        B.set(25, y, "O")
    for x in range(18, 30):                    # the ornate belt
        B.set(x, 26, "G" if x % 3 else "O")
        B.set(x, 27, "O")
    B.rows(25, 22, ["kGGk", "GVWG", "kGGk"])     # the buckle, a small gem
    # spiked pauldrons of dark plate over each shoulder, a high collar between them
    B.rows(14, 13, [
        " kIIIIIIIIIIIIIIIIk  ",
        "kIIIIHHHHHHHHHHIIIHk ",
        "kIIIHH        HHIIHk ",
        "kHHHH          HHHHk ",
        " kHk            kHk  ",
    ])
    # the amulet on his chest, a glowing violet stone in gold
    B.rows(19, 22, [" kk ", "kGGk", "GVWG", "GVVG", "kGGk", " kk "])
    # head: a peaked hood, the skull deep inside it, glowing pinpoints in its sockets and a grin
    B.rows(1, 18, [
        "     kk     ",
        "    kIIk    ",
        "   kIIHHk   ",
        "  kIIHHHHk  ",
        "  kIHkkkHHk ",
        " kIHkCCBkHk ",
        " kIkCCCBAkHk",
        " kIkkVkVkkHk",
        " kIkBCkCBkHk",
        " kIHkBkBkHHk",
        " kIHkCBCkHHk",
        "  kIkkkkkHk ",
        "  kIHHHHHHk ",
    ])
    B.outline()
    # spikes raking up and out from each pauldron, thick enough to keep their color
    B.record = set()
    for bx, by, lean in ((15, 14, -1), (18, 14, -1), (29, 14, 1), (32, 14, 1)):
        for i in range(4):
            x = bx + lean * i * 0.5
            B.set(x, by - i, "I" if i < 3 else "B")
            if i < 2:
                B.set(x - lean, by - i, "H")
    B.ring(B.record)
    return U.save(B, name)


# ---------------------------------------------------------------- arms
def arm(A, shoulder, elbow, hand, lit=True):
    """A dark sleeve, a gold cuff, a bony hand open and raised. Returns the pixels drawn."""
    (sx, sy), (ex, ey), (hx, hy) = shoulder, elbow, hand
    A.record = set()
    steps = ((-0.6, "I"), (0.9, "H"), (9, "H")) if lit else ((-0.9, "I"), (9, "H"))
    capsule(A, sx, sy, ex, ey, 2.3, lambda t, s: shade(-s if lit else s, steps))
    capsule(A, ex, ey, hx, hy, 2.1,
            lambda t, s: ("G" if s < 0.5 else "O") if t > 0.78 else shade(-s if lit else s, steps))
    # the hand, palm up, long fingers curled toward the spell
    A.rows(round(hy) - 3, round(hx) - 1, ["B C", "BCB", "ABA"] if lit else ["C B", "BCB", "ABA"])
    done, A.record = A.record, None
    return done


def orb(cv, x, y, r=2.6):
    """The Focus: a violet orb, a white core, held over the palm."""
    for yy in range(round(y - r - 1), round(y + r + 2)):
        for xx in range(round(x - r - 1), round(x + r + 2)):
            d = math.hypot(xx - x, yy - y)
            if d <= r:
                cv.set(xx, yy, "W" if math.hypot(xx - x + 0.8, yy - y + 0.8) < 1.1 else "V")


def sparks(cv, x, y, seed):
    """A few jagged violet sparks crackling up off a hand."""
    for i, (dx, dy) in enumerate(((-2, -1), (-1, -2), (0, -3), (1, -2), (2, -1))):
        if (i + seed) % 2 == 0:
            cv.set(x + dx, y + dy, "V")
            cv.set(x + dx * 1.7, y + dy * 1.7, "W" if i == 2 else "V")


LEFT = {
    # shoulder, elbow, hand, and which sparks crackle off it (None: none)
    "rest": ((16, 17), (12, 23), (10, 19), 0),
    "rest2": ((16, 17), (12, 23), (10, 19), 1),
    "raise": ((16, 16), (11, 13), (12, 8), None),       # flung up and out, calling the arc
    "thrust": ((16, 17), (24, 21), (33, 19), None),     # both hands driven at the target
    "recover": ((16, 17), (13, 23), (12, 22), 1),
    "flinch": ((16, 18), (14, 24), (16, 27), None),     # knocked back, hands pulled in
    "ward": ((16, 17), (22, 22), (30, 17), None),       # both hands up before him
}
RIGHT = {
    # shoulder, elbow, hand, where the orb floats from the hand, and whether it blazes
    "rest": ((31, 17), (35, 23), (37, 19), (0, -5), False),
    "hot": ((31, 17), (35, 23), (37, 19), (0, -5), True),
    "raise": ((31, 16), (36, 13), (36, 9), (0, -4), True),
    "thrust": ((31, 17), (36, 20), (40, 18), (3, -2), True),
    "recover": ((31, 17), (35, 22), (36, 22), (0, -5), False),
    "flinch": ((31, 18), (33, 24), (31, 27), (1, -4), None),   # None: dimmed, no core
    "ward": ((31, 17), (36, 21), (37, 17), (-2, -4), True),
}


def left_arm(name, pose):
    shoulder, elbow, hand, seed = LEFT[pose]
    A = U.canvas()
    done = arm(A, shoulder, elbow, hand, lit=True)
    A.outline(only=done)
    if seed is not None:
        sparks(A, hand[0], hand[1] - 3, seed)
    return U.save(A, name)


def right_arm(name, pose):
    shoulder, elbow, (hx, hy), (ox, oy), blaze = RIGHT[pose]
    A = U.canvas()
    done = arm(A, shoulder, elbow, (hx, hy), lit=False)
    A.outline(only=done)
    A.record = set()
    x, y = hx + ox, hy + oy
    orb(A, x, y, 3.0 if blaze else 2.6)
    if blaze:                                   # a bigger white heart, a glint
        for dx, dy in ((0, 0), (-1, 0), (0, -1), (-1, -1)):
            A.set(x + dx, y + dy, "W")
    if blaze is None:                           # dimmed: no core
        for dx, dy in ((-1, -1), (0, -1), (-1, 0), (0, 0)):
            A.set(x + dx, y + dy, "V")
    ball, A.record = A.record, None
    A.ring(ball)
    return U.save(A, name)


# ---------------------------------------------------------------- lightning
def bolt_line(cv, points, core="W", glow="V"):
    """A jagged lightning line through points: a white core with a violet glow above and below."""
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            for dy in (-1, 1):
                if cv.get(x, y + dy) == ".":
                    cv.set(x, y + dy, glow)
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
        for i in range(n + 1):
            cv.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, core)


def jag(a, b, steps, amp, seed, sag=0.0):
    """Points from a to b, kinked up and down by a fixed pattern (seed picks it), sagging."""
    pattern = [0.0, 1.0, -0.6, 0.8, -1.0, 0.5, -0.3, 1.0, -0.8, 0.4]
    pts = []
    for i in range(steps + 1):
        t = i / steps
        k = 0.0 if i in (0, steps) else pattern[(i * 3 + seed) % len(pattern)] * amp
        pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + k - sag * math.sin(t * math.pi)))
    return pts


def arc(name, seed):
    """Lightning leaping between his raised hands, over his head."""
    lh = LEFT["raise"][2]
    rh, ro = RIGHT["raise"][2], RIGHT["raise"][3]
    A = U.canvas()
    bolt_line(A, jag((lh[0], lh[1] - 3), (rh[0] + ro[0] - 2, rh[1] + ro[1]), 8, 1.4, seed, sag=4))
    return U.save(A, name)


def bolt(name, seed, x1, burst=False):
    """The bolt hurled from the orb toward the target, out past the edge of his cell."""
    rh, ro = RIGHT["thrust"][2], RIGHT["thrust"][3]
    x0, y0 = rh[0] + ro[0] + 3, rh[1] + ro[1]
    A = U.canvas()
    bolt_line(A, jag((x0, y0), (x1, y0 + 1), 6, 1.6, seed))
    bolt_line(A, jag((x0 + 4, y0), (x0 + 11, y0 + 6), 3, 1.0, seed + 1))   # a fork
    if burst:  # the blow landing: a white flash where the bolt leaves his cell
        for dx, dy in ((0, 0), (1, -1), (1, 1), (-1, -2), (-1, 2), (2, 0), (0, -3), (0, 3)):
            A.set(x1 + dx, y0 + 1 + dy, "W")
    return U.save(A, name)


def ward(name):
    """A curved shield of violet light before him: a clean band, a bright inner edge, and
    three runes set into it."""
    A = U.canvas()
    cx, cy, r = 27, 23, 18.5
    for y in range(A.h):
        for x in A.xs():
            d = math.hypot(x - cx, y - cy)
            a = math.degrees(math.atan2(y - cy, x - cx))
            if abs(a) > 48:
                continue
            fade = abs(a) > 40                  # the tips thin out
            if r - 0.5 <= d < r + 0.5:
                A.set(x, y, "V" if fade else "W")
            elif r + 0.5 <= d < r + (1.5 if fade else 2.3):
                A.set(x, y, "V")
    for deg in (-26, 0, 26):                    # runes: bright crosses on the band
        rx = cx + (r + 1) * math.cos(math.radians(deg))
        ry = cy + (r + 1) * math.sin(math.radians(deg))
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            A.set(rx + dx, ry + dy, "W")
    return U.save(A, name)


# ---------------------------------------------------------------- draw the parts
cloak("cloak")
robe("robe")
robe("robe_left", near=-1, far=-1)
robe("robe_right", near=1, far=1)
robe("robe_crouch", near=-1, far=1, crouch=2)
torso("torso")
U.overlay("eyes_hot", [(23, 8, "W"), (25, 8, "W")])
for pose in LEFT:
    left_arm(f"left_{pose}", pose)
for pose in RIGHT:
    right_arm(f"right_{pose}", pose)
arc("arc_a", 0)
arc("arc_b", 3)
bolt("bolt", 0, 56)
bolt("bolt_hit", 2, 56, burst=True)
ward("ward")


def frame(name, duration, left="rest", right="rest", robe_part="robe", shift=(0, 0),
          hot=False, behind=(), extra=()):
    """shift moves everything above the robe's hem: the body's bob and lean. `behind` parts
    go behind his body (the arc over his head), `extra` in front of everything."""
    sx, sy = shift
    layers = [U.layer(p, sx, sy) for p in ("cloak", *behind)]
    layers.append(U.layer(robe_part))
    body = ["torso", *(["eyes_hot"] if hot else []), f"left_{left}", f"right_{right}", *extra]
    layers += [U.layer(p, sx, sy) for p in body]
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [
    # idle: a slow breath, 1 px; the sparks flicker, and the orb and eyes flare on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, left="rest2", shift=(0, 1)),
    frame("idle_2", 300, right="hot", shift=(0, 1), hot=True),
    # walk: a gliding step, the robe's hem swaying from side to side over his boots
    frame("walk_0", 160, robe_part="robe_left"),
    frame("walk_1", 160, left="rest2", shift=(0, 1)),
    frame("walk_2", 160, robe_part="robe_right"),
    frame("walk_3", 160, left="rest2", shift=(0, 1)),
    # attack: hands flung up, lightning leaping between them over his head and held (flickering,
    # shaking 1 px, the eyes blazing), then both hands driven at the target and the bolt hurled
    frame("attack_0", 160, left="raise", right="raise", shift=(0, -1)),
    frame("attack_1", 220, left="raise", right="raise", hot=True, behind=["arc_a"]),
    frame("attack_2", 90, left="raise", right="raise", shift=(0, 1), hot=True, behind=["arc_b"]),
    frame("attack_3", 220, left="raise", right="raise", hot=True, behind=["arc_a"]),
    frame("attack_4", 60, left="thrust", right="thrust", shift=(1, 0), hot=True, extra=["bolt"]),
    frame("attack_5", 260, left="thrust", right="thrust", shift=(1, 0), extra=["bolt_hit"]),
    frame("attack_6", 200, left="recover", right="recover"),
    # hit: rocked back, his hands pulled in, the orb dimmed
    frame("hit_0", 300, left="flinch", right="flinch", shift=(-2, 1)),
    # guard: sunk low behind a curved wall of violet runes, both hands raised to hold it
    frame("guard_0", 400, left="ward", right="ward", robe_part="robe_crouch", shift=(0, 2),
          extra=["ward"]),
]
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]
U.write(FRAMES, TAGS, {"attack": "attack_5"})  # where the bolt strikes
