// Builds animated unit sprites (docs/SPRITES.md): `npm run sprites`.
// Reads sprites/<unit>/ (sprite.json and parts/*.txt), and writes
//   public/art/sprites/<unit>.png    the packed sheet
//   public/art/sprites/<unit>.json   its atlas, in Aseprite's JSON format
//   src/render/sprites.generated.ts  which units have sprites
// `npm run sprites -- --preview <folder>` also writes review images there (keep them out of the repo):
//   <unit>-sheet-8x.png     every frame at 8×, on a checkerboard
//   <unit>-board.png        the first frame on a hex at 1×, 2× and 3×, as the board shows it
//   <unit>-<tag>-8x.gif     each animation with more than one frame, at 8×
// `npm run sprites -- --check` validates without writing anything.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import {
  asepriteAtlas,
  compileUnit,
  generatedModule,
  packSheet,
  SpriteError,
} from "./sprites/lib.mjs";

const root = new URL("..", import.meta.url).pathname;
const SRC = join(root, "sprites");
const OUT = join(root, "public/art/sprites");
const GENERATED = join(root, "src/render/sprites.generated.ts");
/** The battle floor and hex edge (src/render/palette.ts), so previews match the board. */
const FLOOR = { r: 0x26, g: 0x2b, b: 0x35 };
const FLOOR_EDGE = "#3a4150";
const HEX_SIZE = 32;

const args = process.argv.slice(2);
const check = args.includes("--check");
const previewAt = args.indexOf("--preview");
const previewDir = previewAt >= 0 ? args[previewAt + 1] : undefined;
if (previewAt >= 0 && !previewDir) {
  console.error("--preview needs a folder");
  process.exit(1);
}

function loadUnit(unit) {
  const dir = join(SRC, unit);
  const spec = JSON.parse(readFileSync(join(dir, "sprite.json"), "utf8"));
  const partsDir = join(dir, "parts");
  const parts = {};
  if (existsSync(partsDir)) {
    for (const file of readdirSync(partsDir).sort()) {
      if (file.endsWith(".txt"))
        parts[file.slice(0, -4)] = readFileSync(join(partsDir, file), "utf8");
    }
  }
  return compileUnit(unit, spec, parts);
}

const units = [];
let failed = false;
for (const unit of existsSync(SRC) ? readdirSync(SRC).sort() : []) {
  if (!existsSync(join(SRC, unit, "sprite.json"))) continue;
  try {
    units.push(loadUnit(unit));
  } catch (e) {
    failed = true;
    console.error(e instanceof SpriteError ? e.message : `${unit}: ${e}`);
  }
}
if (failed) process.exit(1);

for (const u of units) {
  const tags = u.tags.map((t) => `${t.name} ${t.to - t.from + 1}`).join(", ");
  console.log(`${u.unit}: ${u.frames.length} frame(s), ${u.colors} colors; ${tags}`);
}
if (check) process.exit(0);

const raw = (data, width, height, extra = {}) =>
  sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), {
    raw: { width, height, channels: 4, ...extra },
  });

mkdirSync(OUT, { recursive: true });
for (const u of units) {
  const sheet = packSheet(u.frames, u.cell);
  await raw(sheet.data, sheet.width, sheet.height)
    .png({ compressionLevel: 9, palette: false })
    .toFile(join(OUT, `${u.unit}.png`));
  const atlas = asepriteAtlas(u, sheet, `${u.unit}.png`);
  writeFileSync(join(OUT, `${u.unit}.json`), `${JSON.stringify(atlas, null, 2)}\n`);
}
writeFileSync(GENERATED, generatedModule(units));
console.log(
  `Wrote ${units.length} sheet(s) to public/art/sprites/ and src/render/sprites.generated.ts`,
);

if (previewDir) {
  const dir = resolve(previewDir);
  mkdirSync(dir, { recursive: true });
  for (const u of units) await writePreviews(u, dir);
  console.log(`Previews in ${dir}`);
}

// --- Previews -------------------------------------------------------------------------------

function checker(width, height, size) {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = (Math.floor(x / size) + Math.floor(y / size)) % 2 ? 0x9a : 0x7c;
      data.set([v, v, v, 255], (y * width + x) * 4);
    }
  }
  return data;
}

async function scaled(pixels, [w, h], k) {
  return raw(pixels, w, h)
    .resize(w * k, h * k, { kernel: "nearest" })
    .png()
    .toBuffer();
}

async function writePreviews(u, dir) {
  const [w, h] = u.cell;
  const K = 8;
  const gap = 8;

  // Every frame at 8× on a checkerboard.
  const sheetW = u.frames.length * (w * K + gap) + gap;
  const sheetH = h * K + gap * 2;
  const tiles = await Promise.all(
    u.frames.map(async (f, i) => ({
      input: await scaled(f.pixels, u.cell, K),
      left: gap + i * (w * K + gap),
      top: gap,
    })),
  );
  await raw(checker(sheetW, sheetH, K * 2), sheetW, sheetH)
    .composite(tiles)
    .png()
    .toFile(join(dir, `${u.unit}-sheet-8x.png`));

  // The first frame standing on a hex, at the zooms the board uses (docs/SPRITES.md, step 0).
  const scales = [1, 2, 3];
  const boxW = HEX_SIZE * 2 + 16;
  const boxH = Math.ceil(HEX_SIZE * Math.sqrt(3)) + h;
  const width = scales.reduce((s, k) => s + boxW * k + 16, 16);
  const height = boxH * 3 + 32;
  const layers = [];
  let left = 16;
  for (const k of scales) {
    const cx = left + (boxW * k) / 2;
    const cy = height - 16 - (HEX_SIZE * Math.sqrt(3) * k) / 2;
    const pts = [0, 1, 2, 3, 4, 5]
      .map((n) => {
        const a = (Math.PI / 3) * n;
        return `${cx + HEX_SIZE * k * Math.cos(a)},${cy + HEX_SIZE * k * Math.sin(a)}`;
      })
      .join(" ");
    layers.push({
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
          `<polygon points="${pts}" fill="none" stroke="${FLOOR_EDGE}" stroke-width="${k}"/></svg>`,
      ),
      left: 0,
      top: 0,
    });
    layers.push({
      input: await scaled(u.frames[0].pixels, u.cell, k),
      left: Math.round(cx - u.anchor[0] * k),
      top: Math.round(cy - u.anchor[1] * k),
    });
    left += boxW * k + 16;
  }
  await sharp({ create: { width, height, channels: 4, background: { ...FLOOR, alpha: 1 } } })
    .composite(layers)
    .png()
    .toFile(join(dir, `${u.unit}-board.png`));

  // Each animation at 8×, on the floor color (GIF has no partial transparency).
  for (const t of u.tags) {
    const frames = u.frames.slice(t.from, t.to + 1);
    if (t.direction === "reverse") frames.reverse();
    if (t.direction === "pingpong") frames.push(...frames.slice(1, -1).reverse());
    if (frames.length < 2) continue;
    const fw = w * K;
    const fh = h * K;
    const stack = new Uint8Array(fw * fh * 4 * frames.length);
    for (const [i, f] of frames.entries()) {
      const flat = await raw(f.pixels, w, h)
        .resize(fw, fh, { kernel: "nearest" })
        .flatten({ background: FLOOR })
        .ensureAlpha()
        .raw()
        .toBuffer();
      stack.set(flat, i * fw * fh * 4);
    }
    await raw(stack, fw, fh * frames.length, { pageHeight: fh })
      .gif({ delay: frames.map((f) => f.duration), loop: 0 })
      .toFile(join(dir, `${u.unit}-${t.name}-8x.gif`));
  }
}
