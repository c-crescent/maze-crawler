# Draws the Brute (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/brute/draw.py` (it formats sprite.json with the repo's biome),
# then `npm run sprites`. The written grids are what the build reads; this script is how they
# were made, so edit here and rerun rather than hand-editing a generated grid.
#
# The design follows his token art (public/art/units/brute.png): a tall bucket helm, lank dark
# hair, a bare, scarred, corpse-pale torso with broken arrow shafts in his back, an iron
# pauldron and vambrace on the far arm only, a wide studded iron girdle over a brown skirt, and
# the token's big blade: a broad, chipped sword hanging point-down from his near hand.
#
# Everything is drawn in cell coordinates (48×48 plus PAD on the left, feet at y 44). Each part is
# cropped to its pixels and placed at its crop offset, plus the frame's shift for that part.
import json
import math
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))

PALETTE = {
    "k": "#1a1216",  # outline
    "A": "#4b3640",  # skin: dark
    "B": "#7e6168",  #       base
    "C": "#a8898a",  #       light
    "D": "#d2b7ac",  #       pale
    "a": "#27262e",  # iron: dark (also his hair)
    "b": "#4a4955",  #       base
    "c": "#77778a",  #       light
    "d": "#aeadb9",  #       pale
    "o": "#8a4b26",  # rust
    "e": "#55101a",  # blood: dark
    "r": "#a3202a",  #        fresh
    "L": "#3d2620",  # leather and cloth: dark
    "M": "#6b4532",  #                    light
    "w": "#efe6dc",  # shine
}


# Extra cell width on the left, for the sword reaching out behind him. Drawing still uses the
# 48-wide cell's coordinates; x runs from -PAD.
PAD = 10


class Canvas:
    def __init__(s, w=48 + PAD, h=48):
        s.w, s.h, s.g, s.record = w, h, [["."] * w for _ in range(h)], None

    def xs(s):
        """The x range to scan, in drawing coordinates."""
        return range(-PAD, s.w - PAD)

    def set(s, x, y, c):
        x, y = round(x) + PAD, round(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            s.g[y][x] = c
            if s.record is not None and c != ".":
                s.record.add((x, y))

    def get(s, x, y):
        x += PAD
        return s.g[y][x] if 0 <= x < s.w and 0 <= y < s.h else "."

    def rows(s, y0, x0, lines):
        for dy, line in enumerate(lines):
            for dx, c in enumerate(line):
                if c != " ":
                    s.set(x0 + dx, y0 + dy, c)

    def outline(s, only=None):
        """Filled pixels touching empty space (4-way) become outline. With `only`, the edge of
        that set of pixels instead, so a piece reads apart from what it overlaps."""
        src = [r[:] for r in s.g]
        inside = (lambda x, y: (x, y) in only) if only else (lambda x, y: src[y][x] != ".")
        for y in range(s.h):
            for x in range(s.w):
                if src[y][x] in ".k" or (only and (x, y) not in only):
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if not (0 <= nx < s.w and 0 <= ny < s.h) or not inside(nx, ny):
                        s.g[y][x] = "k"
                        break


written = {}


def save(canvas, name):
    """Writes the part cropped to its pixels; returns its offset in the canvas."""
    ys = [y for y in range(canvas.h) if any(c != "." for c in canvas.g[y])]
    xs = [x for x in range(canvas.w) if any(canvas.g[y][x] != "." for y in range(canvas.h))]
    x0, y0 = min(xs), min(ys)
    text = "\n".join("".join(r[x0 : max(xs) + 1]) for r in canvas.g[y0 : max(ys) + 1]) + "\n"
    parts = os.path.join(HERE, "parts")
    os.makedirs(parts, exist_ok=True)
    with open(os.path.join(parts, f"{name}.txt"), "w") as f:
        f.write(text)
    written[name] = (x0, y0)
    return x0, y0


def shade(side, steps):
    """Picks a color across a limb: `side` runs from the lit edge (negative) to the dark one."""
    for limit, c in steps:
        if side < limit:
            return c
    return steps[-1][1]


def capsule(cv, ax, ay, bx, by, radius, color):
    """A limb segment from a to b; `color(t, side)` picks each pixel's color."""
    dx, dy = bx - ax, by - ay
    length = math.hypot(dx, dy) or 1.0
    for y in range(cv.h):
        for x in cv.xs():
            t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / (length * length)))
            px, py = ax + t * dx, ay + t * dy
            if math.hypot(x - px, y - py) <= radius:
                side = ((x - px) * dy - (y - py) * dx) / length
                cv.set(x, y, color(t, side))


SKIN = ((-1.6, "D"), (-0.3, "C"), (1.4, "B"), (9, "A"))


# ---------------------------------------------------------------- legs
def legs(name, near=(0, 0), far=(0, 0), crouch=0):
    """Leather-wrapped legs in iron-shod boots. near/far: (foot shift in x, foot lift in y).
    crouch: hips this much lower, knees out."""
    L = Canvas()
    top = 33 + crouch

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            bend = math.sin(t * math.pi) * crouch * (-0.6 if lit else 0.6)
            l = round(hip[0] + (foot[0] - hip[0]) * t + bend)
            r = round(hip[1] + (foot[1] - hip[1]) * t + bend)
            for x in range(l, r + 1):
                u = (x - l) / max(1, r - l)
                c = ("C" if lit else "B") if u < 0.35 else ("B" if lit else "A")
                if y >= foot_y - 4:          # the boot's iron-banded shaft
                    c = "c" if u < 0.3 else ("b" if u < 0.75 else "a")
                    if y == foot_y - 4:
                        c = "a"
                elif (y - top) % 3 == 2:    # the wraps
                    c = "M" if u < 0.4 else "L"
                L.set(x, y, c)

    ny, fy = 42 - near[1], 42 - far[1]
    leg((16, 22), (13 + near[0], 19 + near[0]), ny, True)
    leg((26, 31), (28 + far[0], 33 + far[0]), fy, False)
    nx = 11 + near[0]
    L.rows(ny + 1, nx, ["cccbbbbbba", "bbbbbbaaaa"])  # near boot, toe to the right
    fx = 26 + far[0]
    L.rows(fy + 1, fx, ["cbbbbbbbaa", "bbbbbaaaaa"])
    L.outline()
    return save(L, name)


# ---------------------------------------------------------------- torso, girdle, skirt, head
def torso(name):
    B = Canvas()
    # The bare chest and belly, turned right: the lit near side on the left, the breastbone at
    # x 27, the far side falling into shadow. Widest across the shoulders, narrowing to the waist.
    bounds = {11: (20, 29), 12: (18, 31), 13: (16, 33), 14: (14, 35), 15: (13, 35), 16: (13, 35), 17: (13, 35),
              18: (14, 34), 19: (14, 34), 20: (15, 34), 21: (15, 33), 22: (16, 33),
              23: (16, 32), 24: (17, 32), 25: (17, 32)}
    mid = 26
    for y, (l, r) in bounds.items():
        for x in range(l, r + 1):
            u = x - mid
            if u < -8:
                c = "C"
            elif u < -2:
                c = "D" if 13 <= y <= 16 else "C"
            elif u < 3:
                c = "C"
            elif u < 6:
                c = "B"
            else:
                c = "A"
            B.set(x, y, c)
    for x in range(17, 32):  # under the pecs
        if B.get(x, 19) != ".":
            B.set(x, 19, "B" if x < 24 else "A")
    B.set(mid, 17, "B")
    B.set(mid, 18, "B")
    for y in (21, 23):  # the belly's ridges
        for x in (20, 21, 23, 24, 28, 29):
            B.set(x, y, "B" if x < 26 else "A")
    for y in range(20, 26):
        B.set(mid, y, "B")
    # wounds: gashes across the chest, blood running down
    for x, y, c in ((19, 16, "e"), (20, 17, "r"), (21, 18, "e"), (21, 19, "r"), (21, 20, "e"),
                    (30, 21, "e"), (31, 22, "r"), (31, 23, "e")):
        B.set(x, y, c)
    # the wide iron girdle, studded, with rust in the seams
    for y in range(26, 31):
        l, r = (16, 33) if y < 30 else (17, 32)
        for x in range(l, r + 1):
            u = x - mid
            c = "c" if u < -4 else ("b" if u < 4 else "a")
            if y == 26:
                c = "d" if u < 0 else "c"
            if y == 30:
                c = "a"
            if y == 28 and x % 3 == 0:
                c = "w" if u < 0 else "d"   # studs
            if y == 29 and x % 4 == 1:
                c = "o"
            B.set(x, y, c)
    # the brown skirt, a front flap and the folds either side
    for y in range(31, 36):
        l, r = 16 + (y - 31) // 3, 33 - (y - 31) // 3
        for x in range(l, r + 1):
            c = "M" if (x - l) % 4 < 2 else "L"
            if x > 28:
                c = "L"
            B.set(x, y, c)
    for y in range(31, 38):  # the flap hangs lower
        for x in range(22, 27):
            B.set(x, y, "M" if x < 25 else "L")
    # head: a tall bucket helm, flat-topped, turned right, an eye slit across its front and
    # breathing holes below; dents and rust on the plate
    B.rows(3, 20, [
        " kkkkkkkk ",
        "kddcccbbbk",
        "kdcccccbbk",
        "kdcccccbak",
        "kcccbbbbak",
        "kkkkkkkkkk",
        "kccbbbbbak",
        "kcccbkbkak",
        "kccbbbbbak",
        "kcobbkbkak",
        "kcbbbbbaak",
        " kkkkkkkk ",
    ])
    B.set(22, 4, "w")
    # the far pauldron's top edge peeks over the far shoulder
    B.outline()
    return save(B, name)


def hair(name):
    """Lank dark hair spilling from under the helm down the back of the neck and the shoulder."""
    H = Canvas()
    H.rows(14, 19, [
        "aaaab",
        "abaa ",
        "aaba ",
        "a ba ",
        "a  a ",
    ])
    return save(H, name)


def arrows(name):
    """Broken arrow shafts stuck in his back and shoulders, fletching on the long ones."""
    P = Canvas()
    for (x0, y0), (x1, y1), fletch in (((16, 15), (9, 5), True), ((19, 14), (16, 6), False),
                                       ((31, 13), (37, 4), True)):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            P.set(x, y, "M" if i < n - 1 else ("L" if not fletch else "M"))
        if fletch:
            dx, dy = (x1 - x0) / n, (y1 - y0) / n
            for i in range(3):
                bx, by = x1 - dx * i, y1 - dy * i
                P.set(bx - 1, by, "d")
                P.set(bx + 1, by, "c")
        else:
            P.set(x1, y1, "w")   # snapped end, splintered pale
    return save(P, name)


# ---------------------------------------------------------------- far arm: pauldron and vambrace
def far_arm(name):
    F = Canvas()
    capsule(F, 35, 18, 37, 25, 2.6, lambda t, s: shade(s, ((-0.5, "B"), (9, "A"))))  # upper arm
    # the iron vambrace, rusted, from elbow to wrist, and a big fist
    capsule(F, 37, 25, 37, 31, 3.0,
            lambda t, s: "o" if (t > 0.45 and t < 0.6) else shade(s, ((-1.2, "c"), (1.2, "b"), (9, "a"))))
    F.rows(31, 35, ["BCB", "BBAA", "ABAA"])
    F.rows(32, 35, ["CBBA"])
    F.rows(12, 31, [                      # pauldron, layered plates
        "  kkkkk ",
        " kcddcbk",
        "kccdcbbak",
        "kbbbbbaak",
        "kaaaaaaak",
        "kccccbbak",
        " kbbbaak ",
    ])
    F.outline()
    return save(F, name)


# ---------------------------------------------------------------- near arm and the sword
SWORD = {
    # shoulder, elbow, fist, blade angle (clockwise from straight up, toward the point), blade
    # length past the crossguard
    "rest": ((14, 17), (11, 23.5), (10.5, 29.5), 224, 16.0),
    "sway": ((14, 17), (11.5, 23.5), (11.5, 29.5), 216, 16.0),      # walking, swung forward
    "swayback": ((14, 17), (10.5, 24), (9.5, 30), 232, 16.0),     # walking, swung back
    "raise": ((14, 17), (8, 19), (11, 12), 293, 16.0),            # cocked back over his shoulder
    "swing": ((15, 16), (20, 13), (26, 12), 62, 16.0),            # coming over the top
    "slash": ((15, 17), (20, 23), (25, 27), 132, 16.0),           # cut through, out in front
    "recover": ((14, 17), (14, 24), (17, 29), 140, 16.0),         # point dropping to the floor
    "flinch": ((14, 17), (10, 23.5), (9, 29.5), 236, 16.0),       # knocked back
    "parry": ((14, 17), (16, 26), (22, 25), 8, 16.0),             # blade raised across his front
}


def toward(degrees):
    r = math.radians(degrees)
    return (math.sin(r), -math.cos(r))


def sword_arm(name, pose):
    (sx, sy), (ex, ey), (fx, fy), angle, length = SWORD[pose]
    hdx, hdy = toward(angle)
    pnx, pny = -hdy, hdx  # across the blade; positive is its lit edge (toward the light)
    A = Canvas()
    A.record = set()
    G = 4.0  # the crossguard, this far past the fist

    def along(x, y):
        rx, ry = x - fx, y - fy
        return rx * hdx + ry * hdy, rx * pnx + ry * pny

    for y in range(A.h):
        for x in A.xs():
            u, v = along(x, y)
            # a broad, heavy blade, cleaver-cut at the point: the back edge runs straight, the
            # cutting edge slants in over the last few pixels
            tip = G + length
            half = 3.2
            if G < u <= tip and -half <= v <= half and not (v > -half + (tip - u) * 1.6):
                c = "d" if v > 1.6 else ("c" if v > -0.4 else ("b" if v > -1.8 else "a"))
                if v > 2.2 and u < tip - 2:
                    c = "w" if (u - G) % 5 < 2 else "d"   # the honed edge glints
                if (abs(u - (G + 5.5)) < 1.0 and -1.6 < v < 0.4) or (abs(u - (G + 9)) < 0.7 and v < -1):
                    c = "o"                               # rust on the flat
                if (abs(u - (G + 7)) < 0.8 and v > 2.0) or (abs(u - (G + 3.5)) < 0.6 and v < -2.2):
                    continue                              # chips knocked out of the edges
                A.set(x, y, c)
            elif G - 1.2 < u <= G and abs(v) <= 4.6:      # the crossguard
                A.set(x, y, "c" if u > G - 0.6 and v > -2 else ("b" if v > -2 else "a"))
            elif -4.0 < u <= G - 1.2 and abs(v) <= 1.0:   # the grip, wrapped in leather
                A.set(x, y, "M" if v > 0 else "L")
            elif -5.6 < u <= -4.0 and abs(v) <= 1.6:      # the pommel
                A.set(x, y, "d" if v > 0 else "b")
    blade, A.record = A.record, set()
    # the bare arm: a heavy shoulder, the forearm, a fist around the grip
    capsule(A, sx, sy, ex, ey, 3.4, lambda t, s: shade(-s, SKIN))
    capsule(A, sx + 0.5, sy, sx - 0.5, sy + 2, 3.8, lambda t, s: shade(-s - 0.8, SKIN))  # deltoid
    capsule(A, ex, ey, fx, fy - 1, 3.1, lambda t, s: shade(-s, SKIN))
    A.rows(round(fy) - 2, round(fx) - 2, [
        " CDC ",
        "CDDCB",
        "kCkBk",
        "CBCBA",
        " BBA ",
    ])
    bx, by = sx + (ex - sx) * 0.45 - 1, sy + (ey - sy) * 0.45  # a gash on the upper arm
    A.set(bx, by, "e")
    A.set(bx, by + 1, "r")
    arm, A.record = A.record, None
    A.outline()
    A.outline(only=blade)
    A.outline(only=arm)
    save(A, name)
    return (fx + hdx * (G + length), fy + hdy * (G + length))  # the point


# ---------------------------------------------------------------- effects
def overlay(name, pixels):
    """A small part drawn over others: pixels are (x, y, color) in cell coordinates."""
    O = Canvas()
    for x, y, c in pixels:
        O.set(x, y, c)
    return save(O, name)


def smear(name, start, end, pivot):
    """Speed arcs trailing the blade over the top of the swing."""
    px0, py0 = pivot
    a0 = math.atan2(start[1] - py0, start[0] - px0)
    a1 = math.atan2(end[1] - py0, end[0] - px0)
    if a1 < a0:
        a1 += 2 * math.pi
    r = math.hypot(end[0] - px0, end[1] - py0) * 0.6  # mid-blade, so the arc stays in the cell
    px = []
    for dr, c, begin in ((-4, "c", 0.4), (-2, "d", 0.25), (0, "w", 0.1), (2, "d", 0.3)):
        steps = 48
        for i in range(steps):
            t = begin + (1 - begin) * i / steps
            if i % 8 == 7:
                continue  # broken lines read as motion
            a = a0 + (a1 - a0) * t
            px.append((px0 + (r + dr) * math.cos(a), py0 + (r + dr) * math.sin(a), c))
    return overlay(name, [(x, y, c) for x, y, c in px if y < 44 and x < 47])


def cut(name, pivot, a0, a1, r):
    """The blow landing: a bright crescent where the blade has just cut (from a0 to a1 degrees,
    clockwise from straight right, around the shoulder), thickest in the middle, and sparks."""
    px0, py0 = pivot
    px = []
    steps = 40
    for i in range(steps + 1):
        t = i / steps
        a = math.radians(a0 + (a1 - a0) * t)
        thick = round(2.6 * math.sin(t * math.pi))
        for d in range(-thick, 1):
            c = "w" if d > -thick or thick == 0 else "d"
            if t < 0.15 or t > 0.85:
                c = "c"
            px.append((px0 + (r + d) * math.cos(a), py0 + (r + d) * math.sin(a), c))
    ex, ey = px0 + r * math.cos(math.radians(a1)), py0 + r * math.sin(math.radians(a1))
    px += [(ex + 2, ey - 1, "w"), (ex + 3, ey - 3, "d"), (ex + 4, ey, "c"), (ex - 1, ey + 2, "d")]
    return overlay(name, [(x, y, c) for x, y, c in px if -PAD <= x < 46 and 0 <= y < 46])


# ---------------------------------------------------------------- draw the parts
legs("legs")
legs("legs_stride_near", near=(3, 0), far=(-3, 0))
legs("legs_lift_far", near=(1, 0), far=(-1, 3))
legs("legs_stride_far", near=(-3, 0), far=(3, 0))
legs("legs_lift_near", near=(-1, 3), far=(1, 0))
legs("legs_lunge", near=(3, 0), far=(-2, 0))
legs("legs_brace", near=(-2, 0), far=(2, 0))
legs("legs_crouch", near=(-2, 0), far=(2, 0), crouch=2)
torso("torso")
hair("hair")
arrows("arrows")
far_arm("farm")
points = {pose: sword_arm(f"arm_{pose}", pose) for pose in SWORD}
smear("smear", points["raise"], points["swing"], (16, 14))
cut("cut", (16, 15), -40, 40, 25)


def frame(name, duration, arm_pose="rest", legs_part="legs", shift=(0, 0), extra=(),
          behind=()):
    """shift moves everything above the legs: the body's bob and lean. `behind` parts go under
    the sword arm, `extra` over everything."""
    sx, sy = shift
    layers = []
    for part, moves in (("arrows", True), ("farm", True), (legs_part, False), ("torso", True),
                        ("hair", True), *((p, True) for p in behind),
                        (f"arm_{arm_pose}", True), *((p, True) for p in extra)):
        x, y = written[part]
        layers.append([part, x + (sx if moves else 0), y + (sy if moves else 0)])
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [
    # idle: a slow, heavy breath, 1 px
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1)),
    # walk: a heavy stomp, the body dropping on each contact, the sword swinging with the stride
    frame("walk_0", 160, "swayback", "legs_stride_near", shift=(0, 1)),
    frame("walk_1", 160, "rest", "legs_lift_far"),
    frame("walk_2", 160, "sway", "legs_stride_far", shift=(0, 1)),
    frame("walk_3", 160, "rest", "legs_lift_near"),
    # attack: the sword cocked back over his shoulder, held while he strains (shaking 1 px),
    # whipped over the top, cut down through the target, and its point dropped to the floor
    frame("attack_0", 160, "raise", shift=(-1, 0)),
    frame("attack_1", 220, "raise", "legs_brace", shift=(-1, 1)),
    frame("attack_2", 90, "raise", "legs_brace", shift=(0, 1)),
    frame("attack_3", 220, "raise", "legs_brace", shift=(-1, 1)),
    frame("attack_4", 60, "swing", "legs_lunge", shift=(1, 1), behind=["smear"]),
    frame("attack_5", 260, "slash", "legs_lunge", shift=(2, 1), extra=["cut"]),
    frame("attack_6", 200, "recover", shift=(1, 0)),
    # hit: rocked back, the sword knocked behind him
    frame("hit_0", 300, "flinch", "legs_brace", shift=(-2, 1)),
    # guard: crouched, the blade raised flat across his front
    frame("guard_0", 400, "parry", "legs_crouch", shift=(0, 2)),
]
IMPACT = {"attack": "attack_5"}  # where the blade lands: the game times the target's hit to it
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]

spec = {
    "cell": [48 + PAD, 48],
    "anchor": [24 + PAD, 46],
    "palette": PALETTE,
    "frames": FRAMES,
    "tags": [{"name": n, "from": a, "to": b, "direction": "forward",
              **({"impact": IMPACT[n]} if n in IMPACT else {})} for n, a, b in TAGS],
}
path = os.path.join(HERE, "sprite.json")
with open(path, "w") as f:
    f.write(json.dumps(spec, indent=2) + "\n")
subprocess.run(["npx", "biome", "format", "--write", path], cwd=HERE, check=True,
               capture_output=True)
print(f"brute: {len(written)} parts, {len(FRAMES)} frames")
