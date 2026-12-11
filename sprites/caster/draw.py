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

U = Unit(os.path.dirname(os.path.abspath(__file__)), PALETTE)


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
    # shoulder, elbow, hand
    "rest": ((16, 17), (12, 23), (10, 19)),
}
RIGHT = {
    # shoulder, elbow, hand (holding the orb over its palm)
    "rest": ((31, 17), (35, 23), (37, 19)),
}


def left_arm(name, pose):
    A = U.canvas()
    done = arm(A, *LEFT[pose], lit=True)
    A.outline(only=done)
    A.record = set()
    hx, hy = LEFT[pose][2]
    sparks(A, hx, hy - 3, 0)
    A.record = None
    return U.save(A, name)


def right_arm(name, pose):
    A = U.canvas()
    done = arm(A, *RIGHT[pose], lit=False)
    A.outline(only=done)
    hx, hy = RIGHT[pose][2]
    A.record = set()
    orb(A, hx, hy - 5)
    ball, A.record = A.record, None
    A.ring(ball)
    return U.save(A, name)


# ---------------------------------------------------------------- draw the parts
cloak("cloak")
robe("robe")
torso("torso")
left_arm("left_rest", "rest")
right_arm("right_rest", "rest")


def frame(name, duration, pose="rest", robe_part="robe", shift=(0, 0)):
    """shift moves everything above the robe's hem: the body's bob and lean."""
    sx, sy = shift
    layers = [U.layer("cloak", sx, sy), U.layer(robe_part)]
    layers += [U.layer(p, sx, sy) for p in ("torso", f"left_{pose}", f"right_{pose}")]
    return {"name": name, "duration": duration, "layers": layers}


U.write([frame("idle_0", 400)], [("idle", "idle_0", "idle_0")])
