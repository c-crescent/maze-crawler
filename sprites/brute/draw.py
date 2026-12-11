# Draws the Brute (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file.
# Run it with `python3 sprites/brute/draw.py` (it formats sprite.json with the repo's biome),
# then `npm run sprites`. The written grids are what the build reads; this script is how they
# were made, so edit here and rerun rather than hand-editing a generated grid.
#
# The design follows his token art (public/art/units/brute.png): a tall bucket helm, lank dark
# hair, a bare, scarred, corpse-pale torso with broken arrow shafts in his back, an iron
# pauldron and vambrace on the far arm only, a wide studded iron girdle over a brown skirt. In
# the game he carries a warhammer, so the token's blade is a crude two-handed maul, hanging
# from his near hand with its head on the floor.
#
# Everything is drawn in cell coordinates (48×48, feet at y 44, anchor [24, 46]). Each part is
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


class Canvas:
    def __init__(s, w=48, h=48):
        s.w, s.h, s.g, s.record = w, h, [["."] * w for _ in range(h)], None

    def set(s, x, y, c):
        x, y = round(x), round(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            s.g[y][x] = c
            if s.record is not None and c != ".":
                s.record.add((x, y))

    def get(s, x, y):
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
        for x in range(cv.w):
            t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / (length * length)))
            px, py = ax + t * dx, ay + t * dy
            if math.hypot(x - px, y - py) <= radius:
                side = ((x - px) * dy - (y - py) * dx) / length
                cv.set(x, y, color(t, side))


SKIN = ((-1.6, "D"), (-0.3, "C"), (1.4, "B"), (9, "A"))


# ---------------------------------------------------------------- legs
def legs(name, near=(0, 0), far=(0, 0)):
    """Leather-wrapped legs in iron-shod boots. near/far: (foot shift in x, foot lift in y)."""
    L = Canvas()
    top = 33

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            l = round(hip[0] + (foot[0] - hip[0]) * t)
            r = round(hip[1] + (foot[1] - hip[1]) * t)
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


# ---------------------------------------------------------------- near arm and the maul
MAUL = {
    # shoulder, elbow, fist, hammer angle (clockwise from straight up, toward the head), haft
    # length past the fist to the head center
    "rest": ((14, 17), (11, 24), (10.5, 30.5), 193, 10.5),
}


def toward(degrees):
    r = math.radians(degrees)
    return (math.sin(r), -math.cos(r))


def maul_arm(name, pose):
    (sx, sy), (ex, ey), (fx, fy), angle, reach = MAUL[pose]
    hdx, hdy = toward(angle)
    pnx, pny = -hdy, hdx
    A = Canvas()
    A.record = set()
    hx, hy = fx + hdx * reach, fy + hdy * reach
    px, py = fx - hdx * 3.5, fy - hdy * 3.5

    def haft(t, s):
        c = "M" if s < 0.3 else "L"
        if abs(t - 0.6) < 0.06:
            c = "b"  # an iron band
        return c

    capsule(A, px, py, hx, hy, 1.4, haft)
    for y in range(A.h):
        for x in range(A.w):
            rx, ry = x - hx, y - hy
            u, v = rx * hdx + ry * hdy, rx * pnx + ry * pny  # u along the haft, v across
            # a crude block of iron, wider than it is deep, chipped corners
            if abs(u) <= 3.4 and abs(v) <= 5.0 and not (abs(u) > 2.6 and abs(v) > 4.2):
                c = "c" if v > 2.0 else ("b" if v > -2.5 else "a")
                if u < -2.4:
                    c = "d" if v > -1 else "c"   # the lit top face
                if abs(u) < 1 and abs(v + 1) < 1:
                    c = "o"                      # rust
                A.set(x, y, c)
    maul, A.record = A.record, set()
    # the bare arm: a heavy shoulder, the forearm, a fist around the haft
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
    A.set(12, 20, "e")
    A.set(12, 21, "r")
    arm, A.record = A.record, None
    A.outline()
    A.outline(only=maul)
    A.outline(only=arm)
    return save(A, name)


# ---------------------------------------------------------------- draw the parts
legs("legs")
torso("torso")
hair("hair")
arrows("arrows")
far_arm("farm")
maul_arm("arm_rest", "rest")


def frame(name, duration, arm_pose="rest", legs_part="legs", shift=(0, 0)):
    """shift moves everything above the legs: the body's bob and lean."""
    sx, sy = shift
    layers = []
    for part, moves in (("arrows", True), ("farm", True), (legs_part, False), ("torso", True),
                        ("hair", True), (f"arm_{arm_pose}", True)):
        x, y = written[part]
        layers.append([part, x + (sx if moves else 0), y + (sy if moves else 0)])
    return {"name": name, "duration": duration, "layers": layers}


FRAMES = [frame("idle_0", 400)]
TAGS = [("idle", "idle_0", "idle_0")]

spec = {
    "cell": [48, 48],
    "anchor": [24, 46],
    "palette": PALETTE,
    "frames": FRAMES,
    "tags": [{"name": n, "from": a, "to": b, "direction": "forward"} for n, a, b in TAGS],
}
path = os.path.join(HERE, "sprite.json")
with open(path, "w") as f:
    f.write(json.dumps(spec, indent=2) + "\n")
subprocess.run(["npx", "biome", "format", "--write", path], cwd=HERE, check=True,
               capture_output=True)
print(f"brute: {len(written)} parts, {len(FRAMES)} frames")
