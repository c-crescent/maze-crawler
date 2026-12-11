# Draws the Ironclad (docs/SPRITES.md): writes parts/*.txt and sprite.json next to this file,
# and the same for his warhammer variant in ../ironclad-warhammer/ (it shares the body parts).
# Run it with `python3 sprites/ironclad/draw.py` (it formats sprite.json with the repo's biome),
# then `npm run sprites`. The written grids are what the build reads; this script is how they
# were made, so edit here and rerun rather than
# hand-editing a generated grid (or hand-edit, and stop using this script for that part).
#
# Everything is drawn in cell coordinates (48×48, feet at y 44, anchor [24, 46]). Each part is
# cropped to its pixels and placed at its crop offset, plus the frame's shift for that part.
import json
import math
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT_DIR = HERE  # the unit being written; save() writes into its parts/

PALETTE = {
    "k": "#17141c",  # outline
    "a": "#34343e",  # steel: dark
    "b": "#5d616e",  #        base
    "c": "#8f95a3",  #        light
    "d": "#c4c9d3",  #        pale
    "w": "#f2f4f7",  #        shine
    "e": "#4a1018",  # red: dark
    "r": "#93202c",  #      emblem
    "g": "#ff3b3b",  #      glow
    "q": "#ffc0b0",  #      glow core
    "L": "#3e2c22",  # leather: dark
    "M": "#6e4f36",  #          light
}


# Extra cell width on the left (the warhammer variant's hammer hangs out behind him). Drawing
# still uses the 48-wide cell's coordinates; x runs from -PAD.
PAD = 0


class Canvas:
    def __init__(s, w=None, h=48):
        """A cell-sized canvas by default (with PAD); a part's own canvas when w is given."""
        s.pad = PAD if w is None else 0
        w = 48 + s.pad if w is None else w
        s.w, s.h, s.g, s.record = w, h, [["."] * w for _ in range(h)], None

    def xs(s):
        """The x range to scan, in drawing coordinates."""
        return range(-s.pad, s.w - s.pad)

    def set(s, x, y, c):
        x += s.pad
        if 0 <= x < s.w and 0 <= y < s.h:
            s.g[y][x] = c
            if s.record is not None and c != ".":
                s.record.add((x, y))

    def get(s, x, y):
        x += s.pad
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
    parts = os.path.join(UNIT_DIR, "parts")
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


# ---------------------------------------------------------------- legs
def legs(name, near=(0, 0), far=(0, 0), crouch=0):
    """near/far: (foot shift in x, foot lift in y). crouch: hips this much lower, knees out."""
    L = Canvas()
    top = 31 + crouch

    def leg(hip, foot, foot_y, lit):
        for y in range(top, foot_y + 1):
            t = (y - top) / max(1, foot_y - top)
            bend = math.sin(t * math.pi) * crouch * (-0.6 if lit else 0.6)
            l = round(hip[0] + (foot[0] - hip[0]) * t + bend)
            r = round(hip[1] + (foot[1] - hip[1]) * t + bend)
            for x in range(l, r + 1):
                u = (x - l) / max(1, r - l)
                c = "c" if u < 0.3 else ("b" if u < 0.75 else "a")
                if lit and u < 0.15:
                    c = "d"
                L.set(x, y, c)
            if y in (top + 5, top + 6):  # knee plate, wider than the leg
                for x in range(l - 3, r - 1) if lit else range(l - 1, r + 1):
                    if y == top + 6:
                        c = "a"
                    elif lit:
                        c = "d" if x < l else "c"
                    else:
                        c = "c" if x < l + 1 else "b"
                    L.set(x, y, c)

    ny = 42 - near[1]
    fy = 42 - far[1]
    leg((17, 23), (12.6 + near[0], 19.7 + near[0]), ny, True)
    leg((26, 31), (29.3 + far[0], 34.85 + far[0]), fy, False)
    nx = round(10 + near[0])
    L.rows(ny, nx, ["ccccbbbbba"])  # near sabaton, toe to the right
    L.rows(ny + 1, nx, ["dcccccbbbbbaa", "cbbbbbbbaaaaa"])
    fx = round(28 + far[0])
    L.rows(fy, fx, ["cbbbbbbaa"])
    L.rows(fy + 1, fx, ["cbbbbbbbbaa", "bbbbbbaaaaa"])
    for x in range(nx, nx + 14):  # dark line where the shin meets the sabaton
        if L.get(x, ny - 1) != ".":
            L.set(x, ny - 1, "k")
    for x in range(fx - 1, fx + 11):
        if L.get(x, fy - 1) != ".":
            L.set(x, fy - 1, "k")
    L.outline()
    return save(L, name)


# ---------------------------------------------------------------- torso, skirt and head
def torso(name, shadow=True):
    B = Canvas()
    bounds = {16: (18, 31), 17: (16, 32), 18: (15, 32), 19: (15, 32), 20: (15, 32),
              21: (15, 32), 22: (15, 32), 23: (16, 31), 24: (16, 31), 25: (17, 31),
              26: (17, 31), 27: (18, 30), 28: (18, 30), 29: (17, 31), 30: (17, 31)}
    ridge = 27
    for y, (l, r) in bounds.items():
        xl = 16 + round((y - 17) * 11 / 8)
        xr = 32 - round((y - 18) * 5 / 7)
        for x in range(l, r + 1):
            if y >= 29:
                c = "a" if y == 29 else "b"
                if y == 29 and x % 3 == 0:
                    c = "c"
            elif y < 25 and xl < x < xr:
                if x == ridge:
                    c = "w" if y < 20 else "d"
                elif x < ridge:
                    c = "d" if (y <= 20 and x >= xl + 2) else "c"
                else:
                    c = "a" if x >= xr - 1 else "b"
            elif y < 25 and (x == xl or x == xr):
                c = "a"
            elif y in (26, 28):
                c = "a"
            else:
                c = "c" if x < 22 else ("a" if x > 28 else "b")
            B.set(x, y, c)
    if shadow:  # the raised gauntlet shades the chest behind it
        darker = {"w": "c", "d": "c", "c": "b", "b": "a", "a": "a"}
        for y in range(16, 29):
            for x in range(15, 27):
                if B.get(x, y) in darker:
                    B.set(x, y, darker[B.get(x, y)])
    # scale-mail skirt
    for y in range(31, 42):
        l, r = 20 + (y - 31) // 2, 29 - (y - 31) // 2
        for x in range(l, r + 1):
            B.set(x, y, "b" if (x + y) % 2 == 0 and x % 4 != 1 else "a")
            if (x + y) % 4 == 0 and x < 25:
                B.set(x, y, "c")
        B.set(l, y, "k")
        B.set(r, y, "k")
    B.set(24, 42, "k")
    B.set(25, 42, "k")
    for x in range(17, 32):  # the belt line, over the tops of the legs
        B.set(x, 31, "k")
    # head, turned right: helm side on the left, eye slits and grille on the right; it sits
    # low between the shoulders, behind the guard fist
    B.rows(4, 17, [
        "       k     ",
        "      kwk    ",
        "k    kcdbk   ",
        "kdk kcddcbkk ",
        " kdkcdwddcbak",
        "  kkcdddccbak",
        "  kccccccbbak",
        "  kcbbbbbbaak",
        "  kbbbkgqkgqk",
        "  kbbbakkkkkk",
        "  kbbbabababk",
        "  kbbbabababk",
        "   kbbbbbbak ",
        "    kkkkkkk  ",
    ])
    B.outline()
    return save(B, name)


# ---------------------------------------------------------------- near arm and gauntlet
# The pauldron and rondel stay put; the upper arm, forearm and fist follow (elbow, wrist).
SHOULDER = (10, 23)  # the upper arm's top, under the pauldron
ARM = {
    "guard": ((11, 31), (18.5, 24.5)),    # boxer's guard: elbow tucked, fist at the chin
    "windup": ((5, 31), (9, 29)),         # drawn back to the hip, knuckles forward
    "coil": ((5, 32), (8, 31)),           # pulled back further and lower, loaded
    "swing": ((17, 25), (26, 23)),        # halfway out, behind the smear
    "punch": ((18, 23), (28, 22)),        # fully out at chest height
    "recover": ((13, 29), (21, 24)),      # coming back to the guard
    "flinch": ((9, 31), (15, 26.5)),      # knocked loose, fist low
}


def arm(name, pose):
    (ex, ey), (wx, wy) = ARM[pose]
    A = Canvas()
    capsule(A, SHOULDER[0], SHOULDER[1], ex - 1, ey, 2.5,
            lambda t, s: shade(s, ((-1.5, "c"), (-0.5, "d"), (1.5, "b"), (9, "a"))))
    A.rows(15, 4, [                       # pauldron
        "      kkkkkk",
        "    kkcdddcbkk",
        "   kcdwwddccbk",
        "   kcddddcccbak",
        "   kaaaaaaaaaak",
        "   kcddddccbbak",
        "   kbcccccbbaak",
        "    kaaaaaaaak",
    ])
    A.rows(18, 15, [" kkkk ", "kcddbk", "kdwdak", "kcdbak", "kbbaak", " kkkk "])  # rondel
    A.record = set()
    A.rows(ey - 1, ex - 4, ["cddcbbb", "cdccbba", "bcbbbaa", " bbbaa"])  # elbow cop

    def forearm(t, s):
        c = shade(s, ((-1.8, "d"), (1.2, "c"), (2.6, "b"), (9, "a")))
        if 0.42 < t < 0.55:
            c = "a" if s > -1.8 else "b"  # plate seam
        if t > 0.88:
            c = "b" if s < 1.2 else "a"   # cuff at the wrist
        return c

    capsule(A, ex, ey, wx, wy, 3.8, forearm)
    # The fist continues the forearm, seen from the back of the hand: curled fingers across
    # its front end, the thumb hidden behind.
    length = math.hypot(wx - ex, wy - ey)
    DX, DY = (wx - ex) / length, (wy - ey) / length
    NX, NY = DY, -DX
    CX, CY = wx + DX * 5.2, wy + DY * 5.2
    HL, HW = 6.2, 6.0
    for y in range(A.h):
        for x in range(A.w):
            rx, ry = x - CX, y - CY
            u, v = rx * DX + ry * DY, rx * NX + ry * NY
            if abs(u) > HL or abs(v) > HW or (abs(u) > HL - 1.1 and abs(v) > HW - 1.1):
                continue
            if u < -HL + 1.0:
                c = "k"                               # dark ring at the wrist
            elif u >= 1.4:                            # four fingers across the front end
                f = (v + HW) / (2 * HW) * 4
                if abs(f - round(f)) < 0.22 and 0 < round(f) < 4:
                    c = "." if u > HL - 1.2 else "k"
                else:
                    inner = f - math.floor(f)
                    c = "d" if (inner > 0.6 and u > HL - 2.4) else ("c" if v > -2.0 else "b")
                    if u > HL - 1.0:
                        c = "b" if v > 0 else "a"
            elif u >= 0.6:
                c = "a"                               # where the hand turns into the knuckles
            else:                                     # back of the hand
                c = "d" if v > 1.4 else ("c" if v > -2.4 else "b")
                if v > 2.8 and -3.8 < u < -1.2:
                    c = "w"
            A.set(x, y, c)
    gauntlet, A.record = A.record, None
    A.outline()
    A.outline(only=gauntlet)  # its own outline, so it reads apart from the pauldron
    return save(A, name), (CX + DX * HL, CY)


# ---------------------------------------------------------------- shield and far arm
def shield(name):
    S = Canvas(13, 27)
    for y in range(27):
        if y < 17:
            l, r = 0, 12
        else:
            t = (y - 16) / 10
            l, r = round(t * 6), round(12 - t * 6)
        if y == 0:
            l, r = 2, 10
        if y == 1:
            l, r = 1, 11
        for x in range(l, r + 1):
            u = (x - l) / max(1, r - l)
            c = "b" if u < 0.45 else "a"
            if x == l + 1:
                c = "d"                     # the rim's lit thickness
            elif x == l + 2:
                c = "c"
            elif x == r - 1:
                c = "b"
            if y == 1 and l < x < r:
                c = "c"
            S.set(x, y, c)
    for y, c in ((7, "M"), (8, "L"), (15, "M"), (16, "L")):  # leather straps
        for x in range(3, 11):
            S.set(x, y, c)
    for x, y, c in CRACK:  # the glowing crack, shining through from the outside
        S.set(x, y, c)
    S.outline()
    save(S, name)


CRACK = [(9, 18, "r"), (9, 19, "g"), (8, 20, "g"), (8, 21, "q"), (9, 22, "g"),
         (8, 23, "r"), (10, 19, "r"), (7, 21, "r"), (9, 21, "r")]


def overlay(name, pixels):
    """A small part drawn over others: pixels are (x, y, color) in cell coordinates."""
    O = Canvas()
    for x, y, c in pixels:
        O.set(x, y, c)
    return save(O, name)


def far_arm(name):
    F = Canvas(16, 18)
    F.rows(0, 1, [" bbbbb", "bccbbaa", "bbbbaaa", "aaaaaaa", " abbaa"])  # far pauldron
    for y, x0 in ((5, 3), (6, 3), (7, 3), (8, 4), (9, 4)):
        for i, c in enumerate("bbaa"):
            F.set(x0 + i, y, c)
    for y in range(9, 14):  # forearm, out to the grip
        for x in range(4, 12):
            F.set(x, y, "c" if y == 9 else ("b" if y < 12 else "a"))
    for y in range(8, 15):  # the hand on the grip
        for x in range(11, 15):
            F.set(x, y, "c" if x < 13 and y < 11 else ("b" if y < 13 else "a"))
    F.outline()
    save(F, name)


# ---------------------------------------------------------------- effects
def smear(name, fist):
    """Speed lines trailing the swinging fist."""
    fx, fy = fist
    px = []
    for dy, length, c in ((-4, 7, "c"), (-2, 11, "d"), (0, 14, "w"), (2, 10, "d"), (4, 6, "c")):
        start = round(fx) - 10 - (abs(dy) // 2)
        for i in range(length):
            if (i + dy) % 5 != 4:  # broken lines read as motion
                px.append((start - i, round(fy) + dy, c))
    return overlay(name, px)


def impact(name, fist):
    """A star burst at the knuckles."""
    x, y = round(fist[0]) + 1, round(fist[1])
    return overlay(name, [
        (x, y, "w"), (x + 1, y, "w"), (x + 2, y, "q"), (x + 3, y, "g"),
        (x, y - 1, "q"), (x, y + 1, "q"), (x, y - 2, "g"), (x, y + 2, "g"),
        (x + 1, y - 1, "q"), (x + 1, y + 1, "q"), (x + 2, y - 2, "g"), (x + 2, y + 2, "g"),
        (x - 1, y - 3, "g"), (x - 1, y + 3, "g"),
    ])


# ---------------------------------------------------------------- draw the parts
SHIELD_AT, FARM_AT = (33, 16), (28, 13)
shield("shield")
far_arm("farm")
crack_hot = [(x + SHIELD_AT[0], y + SHIELD_AT[1], c) for x, y, c in
             [(9, 19, "q"), (8, 20, "q"), (8, 21, "w"), (9, 22, "q"), (8, 23, "g"),
              (10, 19, "g"), (7, 21, "g"), (9, 21, "g"), (9, 18, "g")]]
overlay("crack_hot", crack_hot)
overlay("eyes_hot", [(24, 12, "q"), (25, 12, "w"), (27, 12, "q"), (28, 12, "w")])
torso("torso")
torso("torso_open", shadow=False)
legs("legs")
legs("legs_stride_near", near=(3, 0), far=(-3, 0))
legs("legs_lift_far", near=(1, 0), far=(-1, 3))
legs("legs_stride_far", near=(-3, 0), far=(3, 0))
legs("legs_lift_near", near=(-1, 3), far=(1, 0))
legs("legs_lunge", near=(3, 0), far=(-2, 0))
legs("legs_brace", near=(-2, 0), far=(2, 0))
legs("legs_crouch", near=(-2, 0), far=(2, 0), crouch=2)
fists = {}
for pose in ARM:
    _, fists[pose] = arm(f"arm_{pose}", pose)
smear("smear", fists["swing"])


# ---------------------------------------------------------------- frames
def frame(name, duration, torso_part="torso", legs_part="legs", arm_pose="guard",
          shift=(0, 0), hot=False, shield_shift=(0, 0), extra=(), behind=(),
          shield_front=False):
    """shift moves everything above the legs (torso, arms, shield): the body's bob and lean."""
    sx, sy = shift
    hx, hy = sx + shield_shift[0], sy + shield_shift[1]
    x, y = written["shield"]
    held = [["shield", SHIELD_AT[0] + PAD + x + hx, SHIELD_AT[1] + y + hy]]
    if hot:
        x, y = written["crack_hot"]
        held.append(["crack_hot", x + hx, y + hy])
    x, y = written["farm"]
    held.append(["farm", FARM_AT[0] + PAD + x + hx, FARM_AT[1] + y + hy])
    if shield_front:  # the far hand is behind the shield now
        held = held[:-1]
        held.insert(0, ["farm", FARM_AT[0] + PAD + x + hx, FARM_AT[1] + y + hy])
    layers = [] if shield_front else held
    x, y = written[legs_part]
    layers.append([legs_part, x, y])
    for part in [torso_part] + (["eyes_hot"] if hot else []):
        x, y = written[part]
        layers.append([part, x + sx, y + sy])
    if shield_front:
        layers += held
    for part in [*behind, f"arm_{arm_pose}", *extra]:
        x, y = written[part]
        layers.append([part, x + sx, y + sy])
    return {"name": name, "duration": duration, "layers": layers}


impact("impact", fists["punch"])
FRAMES = [
    # idle: a slow breath, 1 px, with the eyes and the crack glowing on the out-breath
    frame("idle_0", 400),
    frame("idle_1", 300, shift=(0, 1)),
    frame("idle_2", 300, shift=(0, 1), hot=True),
    # walk: a heavy stomp; the body drops on each contact
    frame("walk_0", 160, legs_part="legs_stride_near", shift=(0, 1)),
    frame("walk_1", 160, legs_part="legs_lift_far"),
    frame("walk_2", 160, legs_part="legs_stride_far", shift=(0, 1)),
    frame("walk_3", 160, legs_part="legs_lift_near"),
    # attack: wind-up, smear, impact (held), recover
    frame("attack_0", 160, arm_pose="windup", shift=(-1, 0)),
    # held back: he sinks into his stance and strains, shaking 1 px, the glow building
    frame("attack_1", 220, legs_part="legs_brace", arm_pose="coil", shift=(-1, 1), hot=True),
    frame("attack_2", 90, legs_part="legs_brace", arm_pose="coil", shift=(0, 1), hot=True),
    frame("attack_3", 220, legs_part="legs_brace", arm_pose="coil", shift=(-1, 1), hot=True),
    frame("attack_4", 60, torso_part="torso_open", legs_part="legs_lunge", arm_pose="swing",
          shift=(1, 1), behind=["smear"]),
    frame("attack_5", 260, torso_part="torso_open", legs_part="legs_lunge", arm_pose="punch",
          shift=(2, 1), extra=["impact"]),
    frame("attack_6", 200, arm_pose="recover", shift=(1, 0)),
    # hit: rocked back, fist knocked loose
    frame("hit_0", 300, legs_part="legs_brace", arm_pose="flinch", shift=(-2, 1)),
    # guard: crouched behind the shield, raised and pulled in, the crack blazing
    frame("guard_0", 400, legs_part="legs_crouch", shift=(0, 2), shield_shift=(-5, -5),
          hot=True, shield_front=True),
]
IMPACT = {"attack": "attack_5"}  # where the punch lands: the game times the target's hit to it
TAGS = [("idle", "idle_0", "idle_2"), ("walk", "walk_0", "walk_3"),
        ("attack", "attack_0", "attack_6"), ("hit", "hit_0", "hit_0"),
        ("guard", "guard_0", "guard_0")]



def write_unit(frames, tags, impacts):
    """Writes sprite.json for the unit in UNIT_DIR and drops part files this run didn't write."""
    parts = os.path.join(UNIT_DIR, "parts")
    for file in os.listdir(parts):
        if file.endswith(".txt") and file[:-4] not in written:
            os.remove(os.path.join(parts, file))
    spec = {
        "cell": [48 + PAD, 48],
        "anchor": [24 + PAD, 46],
        "palette": PALETTE,
        "frames": frames,
        "tags": [{"name": n, "from": a, "to": b, "direction": "forward",
                  **({"impact": impacts[n]} if n in impacts else {})} for n, a, b in tags],
    }
    path = os.path.join(UNIT_DIR, "sprite.json")
    with open(path, "w") as f:
        f.write(json.dumps(spec, indent=2) + "\n")
    # The repo's formatter has the last word on layout (`npm run lint` checks it).
    subprocess.run(["npx", "biome", "format", "--write", path], cwd=HERE, check=True,
                   capture_output=True)
    print(f"{os.path.basename(UNIT_DIR)}: {len(written)} parts, {len(frames)} frames")


write_unit(FRAMES, TAGS, IMPACT)


# ================================================================ the warhammer variant
# With the warhammer he has a normal armored hand (the giant gauntlet is the other weapon) and
# still carries the shield, so the hammer is one-handed. Same body, legs and shield as above.
def toward(degrees):
    """A direction turned this far clockwise from straight up (90 points the way he faces)."""
    r = math.radians(degrees)
    return (math.sin(r), -math.cos(r))


HAMMER = {
    # fist, elbow, hammer angle (clockwise from straight up, toward the head), haft length past
    # the fist to the head center, elbow cop size, and whether the arm is raised past the
    # pauldron (then the upper arm is drawn over it, from its top).
    # rest: the arm hangs lax and straight, the hand at the belt, and the hammer angles down and
    # back behind him (as in the designer's reference)
    "rest": ((8.5, 32.0), (9.3, 28.0), 222, 10.0, 1.4, False),
    "sway": ((9.5, 32.0), (9.8, 28.0), 212, 10.0, 1.4, False),      # walking, swung forward
    "swayback": ((7.5, 31.5), (8.6, 27.5), 232, 10.0, 1.4, False),  # walking, swung back
    "tuck": ((9.0, 30.0), (9.5, 26.5), 215, 9.0, 1.4, False),       # crouched behind the shield
    "raise": ((12.0, 10.0), (16.0, 17.0), 285, 10.0, 2.6, True),    # cocked back over his head
    "swing": ((24.0, 15.0), (18.0, 19.0), 72, 9.0, 2.6, True),      # coming over the top
    "smash": ((27.0, 29.0), (19.0, 25.0), 145, 9.0, 3.4, False),    # driven into the floor
    "recover": ((16.0, 31.0), (11.0, 28.0), 190, 9.5, 2.6, False),  # lifting it back out
    "flinch": ((7.5, 31.0), (8.6, 27.0), 232, 9.5, 1.4, False),     # knocked back
}


def hammer_arm(name, pose):
    (fx, fy), (ex, ey), angle, reach, cop, raised = HAMMER[pose]
    hdx, hdy = toward(angle)
    pnx, pny = -hdy, hdx  # across the haft
    A = Canvas()

    def upper_arm():
        sx, sy = (11, 19) if raised else SHOULDER
        capsule(A, sx, sy, ex, ey, 3.0,
                lambda t, s: shade(s, ((-1.5, "c"), (-0.5, "d"), (1.5, "b"), (9, "a"))))

    if not raised:
        upper_arm()
    A.rows(15, 4, [                       # pauldron
        "      kkkkkk",
        "    kkcdddcbkk",
        "   kcdwwddccbk",
        "   kcddddcccbak",
        "   kaaaaaaaaaak",
        "   kcddddccbbak",
        "   kbcccccbbaak",
        "    kaaaaaaaak",
    ])
    A.rows(18, 15, [" kkkk ", "kcddbk", "kdwdak", "kcdbak", "kbbaak", " kkkk "])  # rondel
    if raised:
        upper_arm()
    # The hammer: a leather-wrapped haft with steel bands, and a heavy head across its top.
    A.record = set()
    hx, hy = fx + hdx * reach, fy + hdy * reach  # head center
    px, py = fx - hdx * 2.5, fy - hdy * 2.5      # pommel end, just past the hand

    def haft(t, s):
        c = "M" if s < 0.6 else "L"
        if abs(t * reach - reach * 0.55) < 0.8 or t > 0.93:
            c = "c" if s < 0.2 else "b"  # steel band, and the collar under the head
        return c

    capsule(A, px, py, hx, hy, 1.8, haft)
    A.set(round(px - hdx * 1.4), round(py - hdy * 1.4), "c")  # pommel cap
    for y in range(A.h):
        for x in A.xs():
            rx, ry = x - hx, y - hy
            u, v = rx * hdx + ry * hdy, rx * pnx + ry * pny  # u along the haft, v across
            # a maul's block head across the haft, flat striking faces at both ends
            if abs(u) <= 4.0 and abs(v) <= 6.6 and not (abs(u) > 3.2 and abs(v) > 5.8):
                c = "w" if (u < -2.6 and v > -3) else ("d" if u < -1.2 else ("c" if u < 1.6 else "b"))
                if abs(v) > 5.4:
                    c = "b" if u < 0 else "a"   # the striking faces
                elif abs(v) > 4.4:
                    c = "a"                     # a dark band before each face
                if abs(v) < 0.8 and abs(u) < 2.2:
                    c = "g" if abs(u) < 1.0 else "r"  # a red rune glowing through the steel
                A.set(x, y, c)
    hammer, A.record = A.record, set()
    # forearm and a normal-sized fist closed around the haft
    capsule(A, ex, ey, fx, fy, 2.9,
            lambda t, s: "c" if t > 0.85 else shade(s, ((-1.2, "w"), (0.4, "d"), (1.6, "c"), (9, "b"))))
    A.rows(round(fy) - 2, round(fx) - 2, [
        " dwd ",
        "dwwdc",
        "kdkdk",
        "dcdcb",
        " cbb ",
    ])
    # An elbow cop on the outside of the bend: pointed for a sharp bend, small for a lax arm.
    sx, sy = (11, 19) if raised else SHOULDER
    ux, uy = sx - ex, sy - ey                     # elbow to shoulder
    vx, vy = fx - ex, fy - ey                     # elbow to fist
    lu, lv = math.hypot(ux, uy), math.hypot(vx, vy)
    ox, oy = -(ux / lu + vx / lv), -(uy / lu + vy / lv)  # away from the inside of the bend
    lo = math.hypot(ox, oy)
    if lo < 0.05:  # a straight arm: the cop sits on the back of the joint
        ox, oy, lo = vy / lv, -vx / lv, 1.0
        if ox > 0:
            ox, oy = -ox, -oy
    ox, oy = ox / lo, oy / lo
    for y in range(A.h):
        for x in A.xs():
            d = (x - ex) * ox + (y - ey) * oy
            w = abs((x - ex) * -oy + (y - ey) * ox)
            if -1.0 <= d <= cop and w <= 3.0 * (1 - max(0.0, d) / cop) + 0.4:
                A.set(x, y, "d" if (x - ex) * -oy + (y - ey) * ox < -0.5 else ("c" if d < 2 else "b"))
    hand, A.record = A.record, None
    A.outline()
    A.outline(only=hammer)
    A.outline(only=hand)
    save(A, name)
    return (hx, hy)


def hammer_smear(name, raise_head, swing_head, pivot):
    """Speed arcs trailing the hammer head over the top of the swing."""
    px0, py0 = pivot
    a0 = math.atan2(raise_head[1] - py0, raise_head[0] - px0)
    a1 = math.atan2(swing_head[1] - py0, swing_head[0] - px0)
    if a1 < a0:
        a1 += 2 * math.pi
    r = math.hypot(swing_head[0] - px0, swing_head[1] - py0)
    px = []
    for dr, c, start in ((-3, "c", 0.35), (0, "w", 0.15), (3, "d", 0.3)):
        steps = 40
        for i in range(steps):
            t = start + (1 - start) * i / steps
            if i % 7 == 6:
                continue  # broken lines read as motion
            a = a0 + (a1 - a0) * t
            px.append((round(px0 + (r + dr) * math.cos(a)), round(py0 + (r + dr) * math.sin(a)), c))
    # stop short of the head itself
    return overlay(name, [(x, y, c) for x, y, c in px
                          if math.hypot(x - swing_head[0], y - swing_head[1]) > 6.5])


def quake(name, head):
    """The blow landing: sparks off the striking face and dust thrown up along the floor."""
    x, y = round(head[0]), 45
    return overlay(name, [
        (x + 2, y - 1, "w"), (x + 3, y - 2, "q"), (x + 4, y - 3, "g"), (x + 1, y - 2, "q"),
        (x + 1, y - 4, "g"), (x + 5, y - 1, "q"), (x + 6, y - 2, "g"),
        (x - 5, y, "d"), (x - 6, y - 1, "c"), (x - 7, y, "c"), (x - 8, y - 1, "b"),
        (x + 7, y, "d"), (x + 8, y - 1, "c"), (x + 9, y, "c"), (x + 10, y - 1, "b"),
    ])


UNIT_DIR = os.path.join(os.path.dirname(HERE), "ironclad-warhammer")
PAD = 8  # room on the left for the hammer hanging behind him
written.clear()
shield("shield")
far_arm("farm")
overlay("crack_hot", crack_hot)
overlay("eyes_hot", [(24, 12, "q"), (25, 12, "w"), (27, 12, "q"), (28, 12, "w")])
torso("torso_open", shadow=False)
legs("legs")
legs("legs_stride_near", near=(3, 0), far=(-3, 0))
legs("legs_lift_far", near=(1, 0), far=(-1, 3))
legs("legs_stride_far", near=(-3, 0), far=(3, 0))
legs("legs_lift_near", near=(-1, 3), far=(1, 0))
legs("legs_lunge", near=(3, 0), far=(-2, 0))
legs("legs_brace", near=(-2, 0), far=(2, 0))
legs("legs_crouch", near=(-2, 0), far=(2, 0), crouch=2)
heads = {pose: hammer_arm(f"arm_{pose}", pose) for pose in HAMMER}
hammer_smear("smear", heads["raise"], heads["swing"], (17, 18))
quake("quake", heads["smash"])


def hframe(name, duration, arm_pose, **kw):
    return frame(name, duration, torso_part="torso_open", arm_pose=arm_pose, **kw)


write_unit(
    [
        # idle: the same slow breath; the hammer hangs at his side
        hframe("idle_0", 400, "rest"),
        hframe("idle_1", 300, "rest", shift=(0, 1)),
        hframe("idle_2", 300, "rest", shift=(0, 1), hot=True),
        # walk: the same stomp; the hammer swings against the near leg
        hframe("walk_0", 160, "swayback", legs_part="legs_stride_near", shift=(0, 1)),
        hframe("walk_1", 160, "rest", legs_part="legs_lift_far"),
        hframe("walk_2", 160, "sway", legs_part="legs_stride_far", shift=(0, 1)),
        hframe("walk_3", 160, "rest", legs_part="legs_lift_near"),
        # attack: raised and cocked back, held while he strains, over the top, into the floor
        hframe("attack_0", 160, "raise", shift=(-1, 0)),
        hframe("attack_1", 220, "raise", legs_part="legs_brace", shift=(-1, 1), hot=True),
        hframe("attack_2", 90, "raise", legs_part="legs_brace", shift=(0, 1), hot=True),
        hframe("attack_3", 220, "raise", legs_part="legs_brace", shift=(-1, 1), hot=True),
        hframe("attack_4", 60, "swing", legs_part="legs_lunge", shift=(1, 1), behind=["smear"]),
        hframe("attack_5", 260, "smash", legs_part="legs_lunge", shift=(2, 1), extra=["quake"]),
        hframe("attack_6", 200, "recover", shift=(1, 0)),
        # hit: rocked back, the hammer swung behind him
        hframe("hit_0", 300, "flinch", legs_part="legs_brace", shift=(-2, 1)),
        # guard: crouched behind the raised shield, the hammer tucked at his side
        hframe("guard_0", 400, "tuck", legs_part="legs_crouch", shift=(0, 2),
               shield_shift=(-5, -5), hot=True, shield_front=True),
    ],
    TAGS,
    {"attack": "attack_5"},  # where the hammer lands
)
