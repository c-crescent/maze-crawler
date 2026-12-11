import { describe, expect, it } from "vitest";
import {
  asepriteAtlas,
  compileUnit,
  generatedModule,
  MAX_COLORS,
  packSheet,
  parseGrid,
  SpriteError,
} from "../scripts/sprites/lib.mjs";
import { UNIT_SPRITES } from "../src/render/sprites.generated";

/** A valid 4×3 unit with one part and two frames in one tag. */
function spec(overrides: Record<string, unknown> = {}) {
  return {
    cell: [4, 3],
    anchor: [2, 3],
    palette: { k: "#000000", r: "#ff0000" },
    frames: [
      { name: "idle_0", duration: 100, layers: [["dot", 0, 0]] },
      { name: "idle_1", duration: 120, layers: [["dot", 2, 1]] },
    ],
    tags: [{ name: "idle", from: "idle_0", to: "idle_1", direction: "forward" }],
    ...overrides,
  };
}
const PARTS = { dot: "kr\nrk\n" };

/** Every problem compileUnit reports for this input (none: []). */
function problems(s: unknown, parts: Record<string, string> = PARTS): string[] {
  try {
    compileUnit("test", s, parts);
    return [];
  } catch (e) {
    if (e instanceof SpriteError) return e.problems;
    throw e;
  }
}

describe("sprite grids", () => {
  it("parses rows and drops trailing blank lines", () => {
    const out: string[] = [];
    expect(parseGrid("ab\ncd\n\n", "g", out)).toEqual({ w: 2, h: 2, rows: ["ab", "cd"] });
    expect(out).toEqual([]);
  });

  it("rejects ragged rows, whitespace, and empty grids", () => {
    const out: string[] = [];
    expect(parseGrid("ab\nc\n", "g", out)).toBeNull();
    expect(parseGrid("a b\n", "g", out)).toBeNull();
    expect(parseGrid("\n", "g", out)).toBeNull();
    expect(out).toHaveLength(3);
    expect(out[0]).toMatch(/row 2: 1 wide, expected 2/);
    expect(out[1]).toMatch(/whitespace/);
    expect(out[2]).toMatch(/empty/);
  });
});

describe("compileUnit", () => {
  it("draws layers at their offsets, with transparent cells left clear", () => {
    const u = compileUnit("test", spec(), PARTS);
    expect(u.frames.map((f) => f.name)).toEqual(["idle_0", "idle_1"]);
    expect(u.tags).toEqual([{ name: "idle", from: 0, to: 1, direction: "forward" }]);
    const px = (frame: number, x: number, y: number) =>
      Array.from(u.frames[frame]?.pixels.subarray((y * 4 + x) * 4, (y * 4 + x) * 4 + 4) ?? []);
    expect(px(0, 0, 0)).toEqual([0, 0, 0, 255]);
    expect(px(0, 1, 0)).toEqual([255, 0, 0, 255]);
    expect(px(0, 3, 2)).toEqual([0, 0, 0, 0]);
    expect(px(1, 2, 1)).toEqual([0, 0, 0, 255]);
    expect(px(1, 0, 0)).toEqual([0, 0, 0, 0]);
  });

  it("draws later layers on top, and their dots show what is below", () => {
    const u = compileUnit(
      "test",
      spec({
        frames: [
          {
            name: "a",
            duration: 50,
            layers: [
              ["base", 0, 0],
              ["over", 0, 0],
            ],
          },
        ],
        tags: [{ name: "a", from: "a", to: "a" }],
      }),
      { base: "kkkk\n", over: ".r..\n" },
    );
    const row = Array.from(u.frames[0]?.pixels.subarray(0, 16) ?? []);
    expect(row).toEqual([0, 0, 0, 255, 255, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255]);
  });

  it("accepts a valid unit", () => {
    expect(problems(spec())).toEqual([]);
  });

  it("limits the palette and checks its entries", () => {
    const big = Object.fromEntries(
      Array.from({ length: MAX_COLORS + 1 }, (_, i) => [String.fromCharCode(65 + i), "#123456"]),
    );
    expect(problems(spec({ palette: { ...big, k: "#000000", r: "#ff0000" } }))).toEqual([
      expect.stringMatching(/at most 15/),
    ]);
    expect(
      problems(spec({ palette: { k: "#000000", r: "#ff0000", x: "#000", ".": "#ffffff" } })),
    ).toEqual([expect.stringMatching(/"x" is "#000"/), expect.stringMatching(/"\." is reserved/)]);
  });

  it("reports colors missing from the palette", () => {
    expect(problems(spec(), { dot: "kz\nrk\n" })).toEqual([
      expect.stringMatching(/part "dot" \(1, 0\): "z" is not in the palette/),
    ]);
  });

  it("reports parts that leave the cell, are missing, or go unused", () => {
    const frames = [
      { name: "idle_0", duration: 100, layers: [["dot", 3, 0]] },
      { name: "idle_1", duration: 100, layers: [["ghost", 0, 0]] },
    ];
    expect(problems(spec({ frames }), { ...PARTS, spare: "k\n" })).toEqual([
      expect.stringMatching(/part "dot" \(2×2\) at \(3, 0\) leaves the 4×3 cell/),
      expect.stringMatching(/no part "ghost"/),
      expect.stringMatching(/part "spare" is never used/),
    ]);
  });

  it("checks frame names and durations", () => {
    const frames = [
      { name: "idle_0", duration: 0, layers: [["dot", 0, 0]] },
      { name: "idle_0", duration: 10, layers: [["dot", 0, 0]] },
    ];
    expect(
      problems(spec({ frames, tags: [{ name: "idle", from: "idle_0", to: "idle_0" }] })),
    ).toEqual([
      expect.stringMatching(/"duration" must be whole milliseconds/),
      expect.stringMatching(/the name is used twice/),
      expect.stringMatching(/"idle_0" is in no tag/),
    ]);
  });

  it("makes tags cover every frame exactly once, in order", () => {
    const overlap = [
      { name: "a", from: "idle_0", to: "idle_1" },
      { name: "b", from: "idle_1", to: "idle_1" },
    ];
    expect(problems(spec({ tags: overlap }))).toEqual([
      expect.stringMatching(/"idle_1" is in tags "a" and "b"/),
    ]);
    expect(problems(spec({ tags: [{ name: "a", from: "idle_0", to: "idle_0" }] }))).toEqual([
      expect.stringMatching(/"idle_1" is in no tag/),
    ]);
    expect(problems(spec({ tags: [{ name: "a", from: "idle_1", to: "idle_0" }] }))).toEqual([
      expect.stringMatching(/comes after/),
      expect.stringMatching(/"idle_0" is in no tag/),
      expect.stringMatching(/"idle_1" is in no tag/),
    ]);
    expect(
      problems(spec({ tags: [{ name: "a", from: "idle_0", to: "idle_1", direction: "up" }] })),
    ).toEqual([expect.stringMatching(/"direction" must be one of/)]);
  });

  it("times a tag's impact frame from the tag's start, and checks it is the tag's own", () => {
    const tag = { name: "idle", from: "idle_0", to: "idle_1", direction: "forward" };
    const u = compileUnit("test", spec({ tags: [{ ...tag, impact: "idle_1" }] }), PARTS);
    expect(u.tags[0]?.impactMs).toBe(100);
    expect(generatedModule([u])).toContain("impactMs: { idle: 100 },");
    expect(compileUnit("test", spec(), PARTS).tags[0]?.impactMs).toBeUndefined();
    expect(problems(spec({ tags: [{ ...tag, impact: "nope" }] }))).toEqual([
      expect.stringMatching(/"impact" must name one of its own frames/),
    ]);
  });

  it("collects every problem at once", () => {
    expect(problems(spec({ anchor: [9, 9], palette: {} }), { dot: "k\n" }).length).toBe(3);
  });
});

describe("packing and the atlas", () => {
  it("packs frames with transparent padding and writes an Aseprite hash atlas", () => {
    const u = compileUnit("test", spec(), PARTS);
    const sheet = packSheet(u.frames, u.cell);
    // Two frames: two columns of (4 + 2) × (3 + 2).
    expect([sheet.width, sheet.height]).toEqual([12, 5]);
    expect(sheet.rects).toEqual([
      { x: 1, y: 1, w: 4, h: 3 },
      { x: 7, y: 1, w: 4, h: 3 },
    ]);
    // The padding stays clear; the first frame's top-left pixel lands at (1, 1).
    expect(sheet.data[3]).toBe(0);
    expect(Array.from(sheet.data.subarray((1 * 12 + 1) * 4, (1 * 12 + 1) * 4 + 4))).toEqual([
      0, 0, 0, 255,
    ]);

    const atlas = asepriteAtlas(u, sheet, "test.png");
    // Phaser's createFromAseprite looks frames up by index.
    expect(Object.keys(atlas.frames)).toEqual(["0", "1"]);
    expect(atlas.frames["1"]).toMatchObject({ frame: { x: 7, y: 1, w: 4, h: 3 }, duration: 120 });
    expect(atlas.meta).toMatchObject({
      image: "test.png",
      size: { w: 12, h: 5 },
      frameTags: [{ name: "idle", from: 0, to: 1, direction: "forward" }],
    });
  });

  it("generates the module listing units", () => {
    const u = compileUnit("test", spec(), PARTS);
    const src = generatedModule([u]);
    expect(src).toContain('test: {\n    image: "test.png",');
    expect(src).toContain('tags: ["idle"],');
    // A name that isn't a plain identifier is quoted.
    expect(generatedModule([compileUnit("a-b", spec(), PARTS)])).toContain('  "a-b": {');
  });
});

// The committed sources and outputs, through Vite (no Node file APIs in the typed code).
const SPECS = import.meta.glob("../sprites/*/sprite.json", { eager: true, import: "default" });
const PART_FILES = import.meta.glob<string>("../sprites/*/parts/*.txt", {
  eager: true,
  query: "?raw",
  import: "default",
});
const ATLASES = import.meta.glob("../public/art/sprites/*.json", {
  eager: true,
  import: "default",
});

describe("the committed sprites", () => {
  const units = Object.keys(SPECS).map((p) => p.split("/")[2] as string);

  it.each(units)("%s compiles and matches its built sheet and atlas", (unit) => {
    const parts: Record<string, string> = {};
    for (const [path, text] of Object.entries(PART_FILES)) {
      const m = /^\.\.\/sprites\/([^/]+)\/parts\/([^/]+)\.txt$/.exec(path);
      if (m?.[1] === unit && m[2]) parts[m[2]] = text;
    }
    const u = compileUnit(unit, SPECS[`../sprites/${unit}/sprite.json`], parts);
    const built = JSON.parse(
      JSON.stringify(asepriteAtlas(u, packSheet(u.frames, u.cell), `${unit}.png`)),
    );
    // Includes meta.pixels: a stale sheet fails here. Rebuild with `npm run sprites`.
    expect(ATLASES[`../public/art/sprites/${unit}.json`]).toEqual(built);
    expect(UNIT_SPRITES[unit]?.tags).toEqual(u.tags.map((t) => t.name));
    expect(UNIT_SPRITES[unit]?.impactMs).toEqual(
      Object.fromEntries(
        u.tags.flatMap((t) => (t.impactMs === undefined ? [] : [[t.name, t.impactMs]])),
      ),
    );
  });

  it("lists exactly the units in sprites/", () => {
    expect(Object.keys(UNIT_SPRITES).sort()).toEqual([...units].sort());
  });
});
