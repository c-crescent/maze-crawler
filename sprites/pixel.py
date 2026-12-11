# Shared helpers for the sprite drawing scripts (sprites/<unit>/draw.py; docs/SPRITES.md).
# A script makes a Unit, draws parts on its canvases, saves them, and writes sprite.json.
# The Ironclad's and the Brute's scripts predate this module and carry their own copies.
import json
import math
import os
import subprocess


class Unit:
    """One sprite folder: its palette, cell padding (extra columns on the left and on the right,
    for a weapon or a spell reaching out), and the parts written so far."""

    def __init__(self, folder, palette, pad=0, pad_right=0):
        self.dir, self.palette, self.written = folder, palette, {}
        self.pad, self.pad_right = pad, pad_right

    def canvas(self):
        return Canvas(self.pad, 48 + self.pad_right)

    def save(self, canvas, name):
        """Writes the part cropped to its pixels; returns its offset in the cell."""
        g = canvas.g
        ys = [y for y in range(canvas.h) if any(c != "." for c in g[y])]
        xs = [x for x in range(canvas.w) if any(g[y][x] != "." for y in range(canvas.h))]
        x0, y0 = min(xs), min(ys)
        text = "\n".join("".join(r[x0 : max(xs) + 1]) for r in g[y0 : max(ys) + 1]) + "\n"
        parts = os.path.join(self.dir, "parts")
        os.makedirs(parts, exist_ok=True)
        with open(os.path.join(parts, f"{name}.txt"), "w") as f:
            f.write(text)
        self.written[name] = (x0, y0)
        return x0, y0

    def overlay(self, name, pixels):
        """A small part drawn over others: pixels are (x, y, color) in drawing coordinates."""
        o = self.canvas()
        for x, y, c in pixels:
            o.set(x, y, c)
        return self.save(o, name)

    def layer(self, part, dx=0, dy=0):
        x, y = self.written[part]
        return [part, x + dx, y + dy]

    def write(self, frames, tags, impacts=None):
        """Writes sprite.json (formatted by the repo's biome) and drops part files not written
        this run. tags: (name, first frame, last frame)."""
        impacts = impacts or {}
        parts = os.path.join(self.dir, "parts")
        for file in os.listdir(parts):
            if file.endswith(".txt") and file[:-4] not in self.written:
                os.remove(os.path.join(parts, file))
        spec = {
            "cell": [48 + self.pad + self.pad_right, 48],
            "anchor": [24 + self.pad, 46],
            "palette": self.palette,
            "frames": frames,
            "tags": [{"name": n, "from": a, "to": b, "direction": "forward",
                      **({"impact": impacts[n]} if n in impacts else {})} for n, a, b in tags],
        }
        path = os.path.join(self.dir, "sprite.json")
        with open(path, "w") as f:
            f.write(json.dumps(spec, indent=2) + "\n")
        subprocess.run(["npx", "biome", "format", "--write", path], cwd=self.dir, check=True,
                       capture_output=True)
        print(f"{os.path.basename(self.dir)}: {len(self.written)} parts, {len(frames)} frames")


class Canvas:
    """A cell-sized grid (48×48, plus `pad` columns on the left and any added to `w`). Drawing
    uses the 48-wide cell's coordinates, so x runs from -pad."""

    def __init__(s, pad=0, w=48, h=48):
        s.pad, s.w, s.h = pad, w + pad, h
        s.g, s.record = [["."] * s.w for _ in range(h)], None

    def xs(s):
        return range(-s.pad, s.w - s.pad)

    def set(s, x, y, c):
        x, y = round(x) + s.pad, round(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            s.g[y][x] = c
            if s.record is not None and c != ".":
                s.record.add((x, y))

    def get(s, x, y):
        x, y = round(x) + s.pad, round(y)
        return s.g[y][x] if 0 <= x < s.w and 0 <= y < s.h else "."

    def rows(s, y0, x0, lines):
        """Pastes text rows; spaces leave what is there."""
        for dy, line in enumerate(lines):
            for dx, c in enumerate(line):
                if c != " ":
                    s.set(x0 + dx, y0 + dy, c)

    def outline(s, only=None, color="k"):
        """Filled pixels touching empty space (4-way) become outline. With `only` (a set of grid
        cells, as `record` collects them), the edge of that piece instead, so it reads apart
        from what it overlaps."""
        src = [r[:] for r in s.g]
        inside = (lambda x, y: (x, y) in only) if only else (lambda x, y: src[y][x] != ".")
        for y in range(s.h):
            for x in range(s.w):
                if src[y][x] in (".", color) or (only and (x, y) not in only):
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if not (0 <= nx < s.w and 0 <= ny < s.h) or not inside(nx, ny):
                        s.g[y][x] = color
                        break

    def ring(s, only, color="k"):
        """An outline drawn outside a piece instead of on its edge pixels, for pieces too thin to
        give up a pixel (a bow limb, an ear): empty cells touching the piece become outline."""
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] != ".":
                    continue
                if any((x + dx, y + dy) in only for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    s.g[y][x] = color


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


def toward(degrees):
    """A direction turned this far clockwise from straight up (90 points the way he faces)."""
    r = math.radians(degrees)
    return (math.sin(r), -math.cos(r))
