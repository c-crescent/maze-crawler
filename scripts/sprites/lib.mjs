// The sprite compiler's pure half (docs/SPRITES.md): text grids in, RGBA frames, a packed
// sheet, and an Aseprite-format atlas out. No file system and no sharp, so tests can call it.
//
// A unit lives in sprites/<unit>/:
//   sprite.json   cell size, anchor, palette, frames (layers of parts), and tags
//   parts/*.txt   one grid per part, one character per pixel; "." is transparent
//
// sprite.json:
//   {
//     "cell": [48, 48],              frame size in pixels
//     "anchor": [24, 46],            the point that sits on the hex center (between the feet)
//     "palette": { "k": "#1b1424" }, at most 15 colors; "." is reserved for transparent
//     "frames": [{ "name": "idle_0", "duration": 300, "layers": [["body", 0, 0], ["arm", 8, 17]] }],
//     "tags": [{ "name": "idle", "from": "idle_0", "to": "idle_0", "direction": "forward" }]
//   }
// A tag may add "impact": the frame in it where a blow lands, so the game can time the target's
// hit to it (an attack's wind-up can be long).
// Layers draw in order, later ones on top; a part's "." cells leave what is below showing.
// Each tag spans a run of consecutive frames, and every frame belongs to exactly one tag.

/** Most colors a palette may hold, besides transparent (a GBA palette: 16 slots, one clear). */
export const MAX_COLORS = 15;
export const TRANSPARENT = ".";
const DIRECTIONS = ["forward", "reverse", "pingpong"];

/** Thrown with every problem found, not just the first. */
export class SpriteError extends Error {
  /** @param {string} unit @param {string[]} problems */
  constructor(unit, problems) {
    super(`${unit}: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    this.name = "SpriteError";
    this.problems = problems;
  }
}

/**
 * Parses one grid. Trailing blank lines are dropped; every row must be the same width and
 * hold no whitespace.
 * @param {string} text
 * @param {string} label used in error messages
 * @param {string[]} problems collects errors
 * @returns {{ w: number, h: number, rows: string[] } | null}
 */
export function parseGrid(text, label, problems) {
  const rows = text.replace(/\r\n?/g, "\n").split("\n");
  while (rows.length > 0 && rows[rows.length - 1] === "") rows.pop();
  if (rows.length === 0) {
    problems.push(`${label}: the grid is empty`);
    return null;
  }
  const w = rows[0].length;
  let ok = true;
  rows.forEach((row, i) => {
    if (/\s/.test(row)) {
      problems.push(`${label} row ${i + 1}: whitespace (use "." for transparent)`);
      ok = false;
    } else if (row.length !== w) {
      problems.push(`${label} row ${i + 1}: ${row.length} wide, expected ${w} like row 1`);
      ok = false;
    }
  });
  return ok ? { w, h: rows.length, rows } : null;
}

/** @param {string} hex "#rrggbb" @returns {[number, number, number] | null} */
function parseColor(hex) {
  const m = /^#([0-9a-fA-F]{6})$/.exec(hex);
  if (!m) return null;
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** @param {unknown} v */
const isInt = (v) => typeof v === "number" && Number.isInteger(v);

/**
 * Validates a unit and draws its frames.
 * @param {string} unit the unit's name (its folder)
 * @param {any} spec the parsed sprite.json
 * @param {Record<string, string>} partTexts part name → grid text
 * @returns {{
 *   unit: string,
 *   cell: [number, number],
 *   anchor: [number, number],
 *   colors: number,
 *   frames: { name: string, duration: number, pixels: Uint8Array }[],
 *   tags: { name: string, from: number, to: number, direction: string, impactMs?: number }[],
 * }}
 */
export function compileUnit(unit, spec, partTexts) {
  /** @type {string[]} */
  const problems = [];
  const fail = () => new SpriteError(unit, problems);

  // Cell and anchor.
  const cell = spec?.cell;
  if (!Array.isArray(cell) || cell.length !== 2 || !cell.every((n) => isInt(n) && n > 0)) {
    problems.push(`"cell" must be [width, height] in whole pixels`);
    throw fail();
  }
  const [cw, ch] = cell;
  const anchor = spec.anchor;
  if (
    !Array.isArray(anchor) ||
    anchor.length !== 2 ||
    !anchor.every(isInt) ||
    anchor[0] < 0 ||
    anchor[0] > cw ||
    anchor[1] < 0 ||
    anchor[1] > ch
  ) {
    problems.push(`"anchor" must be [x, y] inside the ${cw}×${ch} cell`);
  }

  // Palette.
  /** @type {Map<string, [number, number, number]>} */
  const palette = new Map();
  const entries = Object.entries(spec.palette ?? {});
  if (entries.length === 0) problems.push(`"palette" is missing or empty`);
  if (entries.length > MAX_COLORS) {
    problems.push(`the palette has ${entries.length} colors; at most ${MAX_COLORS} (plus ".")`);
  }
  for (const [char, hex] of entries) {
    if (char === TRANSPARENT) problems.push(`palette: "." is reserved for transparent`);
    else if ([...char].length !== 1 || /\s/.test(char)) {
      problems.push(`palette: key "${char}" must be one non-space character`);
    } else {
      const rgb = typeof hex === "string" ? parseColor(hex) : null;
      if (!rgb) problems.push(`palette: "${char}" is ${JSON.stringify(hex)}, expected "#rrggbb"`);
      else palette.set(char, rgb);
    }
  }

  // Parts.
  /** @type {Map<string, { w: number, h: number, rows: string[] }>} */
  const parts = new Map();
  for (const [name, text] of Object.entries(partTexts)) {
    const grid = parseGrid(text, `part "${name}"`, problems);
    if (!grid) continue;
    grid.rows.forEach((row, y) => {
      [...row].forEach((c, x) => {
        if (c !== TRANSPARENT && !palette.has(c)) {
          problems.push(`part "${name}" (${x}, ${y}): "${c}" is not in the palette`);
        }
      });
    });
    parts.set(name, grid);
  }

  // Frames.
  const specFrames = Array.isArray(spec.frames) ? spec.frames : [];
  if (specFrames.length === 0) problems.push(`"frames" is missing or empty`);
  /** @type {Map<string, number>} */
  const frameIndex = new Map();
  /** @type {Set<string>} */
  const usedParts = new Set();
  specFrames.forEach((f, i) => {
    const label = `frame ${i} ("${f?.name}")`;
    if (typeof f?.name !== "string" || f.name === "") problems.push(`frame ${i}: needs a "name"`);
    else if (frameIndex.has(f.name)) problems.push(`${label}: the name is used twice`);
    else frameIndex.set(f.name, i);
    if (!isInt(f?.duration) || f.duration <= 0) {
      problems.push(`${label}: "duration" must be whole milliseconds above 0`);
    }
    const layers = Array.isArray(f?.layers) ? f.layers : [];
    if (layers.length === 0) problems.push(`${label}: needs at least one layer`);
    for (const layer of layers) {
      const [name, x, y] = Array.isArray(layer) ? layer : [];
      if (!isInt(x) || !isInt(y)) {
        problems.push(`${label}: layer ${JSON.stringify(layer)} must be ["part", x, y]`);
        continue;
      }
      const part = parts.get(name);
      if (!part) {
        if (!(name in partTexts)) problems.push(`${label}: no part "${name}" (parts/${name}.txt)`);
        continue;
      }
      usedParts.add(name);
      if (x < 0 || y < 0 || x + part.w > cw || y + part.h > ch) {
        problems.push(
          `${label}: part "${name}" (${part.w}×${part.h}) at (${x}, ${y}) leaves the ${cw}×${ch} cell`,
        );
      }
    }
  });
  for (const name of parts.keys()) {
    if (!usedParts.has(name)) problems.push(`part "${name}" is never used`);
  }

  // Tags.
  const specTags = Array.isArray(spec.tags) ? spec.tags : [];
  if (specTags.length === 0) problems.push(`"tags" is missing or empty`);
  /** @type {{ name: string, from: number, to: number, direction: string, impactMs?: number }[]} */
  const tags = [];
  /** @type {(string | undefined)[]} */
  const owner = specFrames.map(() => undefined);
  /** @type {Set<string>} */
  const tagNames = new Set();
  for (const t of specTags) {
    const label = `tag "${t?.name}"`;
    if (typeof t?.name !== "string" || t.name === "") {
      problems.push(`a tag needs a "name"`);
      continue;
    }
    if (tagNames.has(t.name)) problems.push(`${label}: the name is used twice`);
    tagNames.add(t.name);
    const from = frameIndex.get(t.from);
    const to = frameIndex.get(t.to);
    if (from === undefined) problems.push(`${label}: "from" names no frame (${t.from})`);
    if (to === undefined) problems.push(`${label}: "to" names no frame (${t.to})`);
    const direction = t.direction ?? "forward";
    if (!DIRECTIONS.includes(direction)) {
      problems.push(`${label}: "direction" must be one of ${DIRECTIONS.join(", ")}`);
    }
    if (from === undefined || to === undefined) continue;
    if (from > to) {
      problems.push(`${label}: "from" (${t.from}) comes after "to" (${t.to})`);
      continue;
    }
    for (let i = from; i <= to; i++) {
      if (owner[i])
        problems.push(`frame "${specFrames[i].name}" is in tags "${owner[i]}" and "${t.name}"`);
      owner[i] = t.name;
    }
    /** @type {{ name: string, from: number, to: number, direction: string, impactMs?: number }} */
    const tag = { name: t.name, from, to, direction };
    if (t.impact !== undefined) {
      const at = frameIndex.get(t.impact);
      if (at === undefined || at < from || at > to) {
        problems.push(`${label}: "impact" must name one of its own frames (${t.impact})`);
      } else {
        tag.impactMs = specFrames.slice(from, at).reduce((ms, f) => ms + f.duration, 0);
      }
    }
    tags.push(tag);
  }
  owner.forEach((o, i) => {
    if (!o && specTags.length > 0) problems.push(`frame "${specFrames[i]?.name}" is in no tag`);
  });

  if (problems.length > 0) throw fail();

  // Draw.
  const frames = specFrames.map((f) => {
    const pixels = new Uint8Array(cw * ch * 4);
    for (const [name, ox, oy] of f.layers) {
      const part = /** @type {{ w: number, h: number, rows: string[] }} */ (parts.get(name));
      part.rows.forEach((row, y) => {
        [...row].forEach((c, x) => {
          if (c === TRANSPARENT) return;
          const rgb = /** @type {[number, number, number]} */ (palette.get(c));
          const i = ((oy + y) * cw + (ox + x)) * 4;
          pixels[i] = rgb[0];
          pixels[i + 1] = rgb[1];
          pixels[i + 2] = rgb[2];
          pixels[i + 3] = 255;
        });
      });
    }
    return { name: f.name, duration: f.duration, pixels };
  });

  return {
    unit,
    cell: [cw, ch],
    anchor: /** @type {[number, number]} */ (anchor),
    colors: palette.size,
    frames,
    tags,
  };
}

/**
 * Packs frames into a grid sheet (about square), with transparent padding around every frame
 * so filtering at fractional zoom never samples a neighbor.
 * @param {{ pixels: Uint8Array }[]} frames
 * @param {[number, number]} cell
 * @param {number} [pad]
 */
export function packSheet(frames, [cw, ch], pad = 1) {
  const cols = Math.ceil(Math.sqrt(frames.length));
  const rowsN = Math.ceil(frames.length / cols);
  const width = cols * (cw + pad * 2);
  const height = rowsN * (ch + pad * 2);
  const data = new Uint8Array(width * height * 4);
  const rects = frames.map((f, n) => {
    const x = (n % cols) * (cw + pad * 2) + pad;
    const y = Math.floor(n / cols) * (ch + pad * 2) + pad;
    for (let row = 0; row < ch; row++) {
      data.set(f.pixels.subarray(row * cw * 4, (row + 1) * cw * 4), ((y + row) * width + x) * 4);
    }
    return { x, y, w: cw, h: ch };
  });
  return { width, height, data, rects };
}

/**
 * FNV-1a over a sheet's pixels: the atlas records it, so a test can tell when the committed
 * sheet no longer matches its source.
 * @param {Uint8Array} data
 */
export function pixelHash(data) {
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/**
 * The atlas in Aseprite's JSON export format ("Hash", frames named by index), which Phaser's
 * load.aseprite and anims.createFromAseprite read.
 * @param {ReturnType<typeof compileUnit>} unit
 * @param {ReturnType<typeof packSheet>} sheet
 * @param {string} image the sheet's file name
 */
export function asepriteAtlas(unit, sheet, image) {
  const [w, h] = unit.cell;
  /** @type {Record<string, object>} */
  const frames = {};
  unit.frames.forEach((f, i) => {
    const r = sheet.rects[i];
    frames[String(i)] = {
      frame: { x: r.x, y: r.y, w: r.w, h: r.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w, h },
      sourceSize: { w, h },
      duration: f.duration,
    };
  });
  return {
    frames,
    meta: {
      app: "maze-crawler scripts/build-sprites.mjs",
      version: "1",
      image,
      format: "RGBA8888",
      size: { w: sheet.width, h: sheet.height },
      scale: "1",
      pixels: pixelHash(sheet.data),
      frameTags: unit.tags.map((t) => ({
        name: t.name,
        from: t.from,
        to: t.to,
        direction: t.direction,
      })),
    },
  };
}

/**
 * The generated module listing the units that have sprites.
 * @param {ReturnType<typeof compileUnit>[]} units
 */
export function generatedModule(units) {
  const sorted = [...units].sort((a, b) => a.unit.localeCompare(b.unit));
  const body = sorted
    .map((u) => {
      const tags = u.tags.map((t) => JSON.stringify(t.name)).join(", ");
      const impacts = u.tags
        .filter((t) => t.impactMs !== undefined)
        .map((t) => `${t.name}: ${t.impactMs}`)
        .join(", ");
      return [
        `  ${/^[A-Za-z_$][\w$]*$/.test(u.unit) ? u.unit : JSON.stringify(u.unit)}: {`,
        `    image: "${u.unit}.png",`,
        `    atlas: "${u.unit}.json",`,
        `    cell: [${u.cell[0]}, ${u.cell[1]}],`,
        `    anchor: [${u.anchor[0]}, ${u.anchor[1]}],`,
        `    tags: [${tags}],`,
        `    impactMs: {${impacts ? ` ${impacts} ` : ""}},`,
        "  },",
      ].join("\n");
    })
    .join("\n");
  return `// Generated by scripts/build-sprites.mjs (npm run sprites). Do not edit.

export interface UnitSpriteInfo {
  /** The sheet and its Aseprite-format atlas, in public/art/sprites/. */
  image: string;
  atlas: string;
  /** Frame size in sprite pixels (one sprite pixel is one world unit). */
  cell: readonly [number, number];
  /** The frame point that sits on the hex center. */
  anchor: readonly [number, number];
  /** Animation names, in sheet order. */
  tags: readonly string[];
  /** Milliseconds into an animation where its blow lands, for those that mark one. */
  impactMs: Readonly<Record<string, number>>;
}

/**
 * Animated sprites by name (docs/SPRITES.md): a form, a kind with a weapon ("ironclad-warhammer"),
 * or a kind. A unit with none of its names here keeps its token art.
 */
export const UNIT_SPRITES: Readonly<Record<string, UnitSpriteInfo>> = {
${body}
};
`;
}
