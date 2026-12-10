// Imports temporary art: `npm run art -- <folder>` (no folder: just report coverage).
// Files are named after what they show: a unit kind or form (ironclad, brute, bear) or an
// ability/action (piston, guard). They match loosely: "Ironclad_v2.PNG" and "ironclad-idle.webp"
// both become ironclad.*. The folder is searched recursively.
// Raster images are trimmed to a square from their middle, then shrunk to MAX_PX (never enlarged,
// alpha kept), as they are copied. The trim is lossy: keep the originals.
// `npm run art -- --resize` does the same to the files already in public/art/ in place.
// Copies into public/art/{units,abilities}/, writes src/render/art.generated.ts, and rewrites
// the ticks in docs/ART_CHECKLIST.md.

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
const MAX_PX = 256;
const RASTER = new Set([".png", ".webp", ".jpg", ".jpeg"]);
const EXT = new Set([".png", ".webp", ".jpg", ".jpeg", ".svg", ".gif"]);

function union(file, name) {
  const src = readFileSync(join(root, file), "utf8");
  const m = src.match(new RegExp(`export type ${name} =([^;]*);`));
  if (!m) throw new Error(`type ${name} not found in ${file}`);
  return [...m[1].matchAll(/"([a-zA-Z]+)"/g)].map((x) => x[1]);
}

const characters = union("src/core/tuning.ts", "CharacterId");
const abilityIds = union("src/core/battle/types.ts", "AbilityId");

// Display names and who owns what, for the checklist. M1 plays the trio (docs/HANDOFF.md).
const M1_CHARACTERS = ["ironclad", "feral", "marrow"];
const OWNER = {
  piston: "Ironclad",
  haul: "Ironclad",
  bulwark: "Ironclad",
  pinningShot: "Feral",
  snare: "Feral",
  roar: "Feral (bear)",
  pounce: "Feral (wolf)",
  bloom: "Feral (stag)",
  purify: "Feral (stag)",
  drain: "Marrow",
  hexOfRot: "Marrow",
  bloodWard: "Marrow",
  graveGrasp: "Marrow",
  attack: "Everyone",
  heavyBlow: "Ironclad (his attack)",
  guard: "Everyone",
  swapWeapon: "Feral",
};
const ACTIONS = ["attack", "heavyBlow", "guard", "swapWeapon"];

const SECTIONS = {
  units: [
    ["Party (M1)", M1_CHARACTERS],
    ["Enemies", ["brute", "skirmisher", "caster"]],
    ["Minions (the Marrow's; their art also shows on the Raise buttons)", ["zombie", "skeleton"]],
    ["Feral forms (their art also shows on the Shift buttons)", ["bear", "wolf", "stag"]],
    ["Later characters (not in M1)", characters.filter((c) => !M1_CHARACTERS.includes(c))],
  ],
  abilities: [
    ["Abilities (M1)", abilityIds],
    ["Actions", ACTIONS],
  ],
};
const names = (dir) => SECTIONS[dir].flatMap(([, list]) => list);
const dirOf = (name) => (names("units").includes(name) ? "units" : "abilities");
const allNames = [...names("units"), ...names("abilities")];

const kb = (n) => `${Math.round(n / 1024)} KB`;

/** Writes `from` to `to`: a raster image is trimmed to a square from its middle, then shrunk to MAX_PX if bigger. Returns a note for the log. */
async function place(from, to) {
  const ext = extname(to).toLowerCase();
  const input = readFileSync(from);
  if (!RASTER.has(ext)) {
    writeFileSync(to, input);
    return "";
  }
  const upright = await sharp(input).rotate().toBuffer();
  const { width, height } = await sharp(upright).metadata();
  const side = Math.min(width, height);
  let img = sharp(upright);
  if (width !== height) {
    img = img.extract({
      left: Math.floor((width - side) / 2),
      top: Math.floor((height - side) / 2),
      width: side,
      height: side,
    });
  }
  if (side > MAX_PX) img = img.resize(MAX_PX, MAX_PX);
  const fmt = { ".png": "png", ".webp": "webp" }[ext] ?? "jpeg";
  const out = await img
    .toFormat(fmt, fmt === "png" ? { compressionLevel: 9, effort: 10, palette: false } : {})
    .toBuffer();
  // Already square and within MAX_PX: keep the original bytes if re-encoding would not be smaller.
  const untouched = width === height && side <= MAX_PX;
  const best = untouched && out.length >= input.length ? input : out;
  const final = Math.min(side, MAX_PX);
  writeFileSync(to, best);
  return ` (${width}x${height} -> ${final}x${final}, ${kb(input.length)} -> ${kb(best.length)})`;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

const art = { units: {}, abilities: {} };
for (const dir of ["units", "abilities"]) {
  const out = join(root, "public/art", dir);
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) {
    if (EXT.has(extname(f).toLowerCase())) art[dir][basename(f, extname(f))] = f;
  }
}

// A Windows path pasted from Explorer (C:\Users\you\art, or a \\wsl$ share) is converted in WSL.
const args = process.argv.slice(2);
const resizeExisting = args.includes("--resize");
let src = args.find((a) => !a.startsWith("--"));
if (src && /^([a-zA-Z]:[\\/]|\\\\)/.test(src)) {
  try {
    src = execFileSync("wslpath", ["-u", src], { encoding: "utf8" }).trim();
  } catch {
    console.error(`Can't convert the Windows path (wslpath failed): ${src}`);
    process.exit(1);
  }
}
if (src && !existsSync(src)) {
  console.error(`Folder not found: ${src}`);
  process.exit(1);
}
const unmatched = [];
if (src) {
  // Longest name first, so a name that begins with another still wins; case-insensitive.
  const byLength = [...allNames].sort((a, b) => b.length - a.length);
  for (const path of walk(src).sort()) {
    const ext = extname(path).toLowerCase();
    if (!EXT.has(ext)) continue;
    const stem = basename(path, extname(path)).toLowerCase();
    const name = byLength.find((n) => stem === n.toLowerCase() || stem.startsWith(n.toLowerCase()));
    if (!name) {
      unmatched.push(basename(path));
      continue;
    }
    const dir = dirOf(name);
    const old = art[dir][name];
    if (old && old !== name + ext) {
      // Never delete: a file of the same name with another extension is set aside, not lost.
      const aside = join(root, "public/art/_replaced", dir);
      mkdirSync(aside, { recursive: true });
      renameSync(join(root, "public/art", dir, old), join(aside, old));
      console.log(`  (set aside ${dir}/${old} in public/art/_replaced/)`);
    }
    const note = await place(path, join(root, "public/art", dir, name + ext));
    art[dir][name] = name + ext;
    console.log(`  ${basename(path)} -> ${dir}/${name}${ext}${note}`);
  }
}

if (resizeExisting) {
  for (const dir of ["units", "abilities"]) {
    for (const file of Object.values(art[dir])) {
      const path = join(root, "public/art", dir, file);
      console.log(`  ${dir}/${file}${await place(path, path)}`);
    }
  }
}

const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const obj = (o) => JSON.stringify(sort(o), null, 2);
writeFileSync(
  join(root, "src/render/art.generated.ts"),
  `// Generated by scripts/import-art.mjs (npm run art). Do not edit.

/** Unit art in public/art/units/, by kind or form. A name missing here is drawn as a disc. */
export const UNIT_ART: Readonly<Record<string, string>> = ${obj(art.units)};

/** Ability and action art in public/art/abilities/. A name missing here keeps its text button. */
export const ABILITY_ART: Readonly<Record<string, string>> = ${obj(art.abilities)};
`,
);

// The checklist: ticks follow the files, so it can't drift.
const lines = [
  "# Temporary art checklist",
  "",
  "Generated by `npm run art` (scripts/import-art.mjs); the ticks follow the files in `public/art/`, so don't tick by hand.",
  "Add art with `npm run art -- <folder>`. Name each file after the entry (`ironclad.png`, `hexOfRot.png`); extra text after the name is fine (`Ironclad_v2.png`).",
  "The importer trims each image to a square from its middle and shrinks it to 256 px, so keep the subject centered. Everything is drawn round, 26-72 px across. Anything missing falls back to the old disc or text button.",
];
let have = 0;
let total = 0;
for (const dir of ["units", "abilities"]) {
  lines.push(
    "",
    `## ${dir === "units" ? "Units" : "Abilities and actions"} (\`public/art/${dir}/\`)`,
  );
  for (const [title, list] of SECTIONS[dir]) {
    lines.push("", `### ${title}`, "");
    for (const n of list) {
      const file = art[dir][n];
      const m1 = !title.startsWith("Later");
      if (m1) {
        total++;
        if (file) have++;
      }
      const owner = OWNER[n] ? ` (${OWNER[n]})` : "";
      lines.push(`- [${file ? "x" : " "}] \`${n}\`${owner}${file ? ` — ${file}` : ""}`);
    }
  }
}
lines.splice(5, 0, "", `**M1 coverage: ${have}/${total}**`);
writeFileSync(join(root, "docs/ART_CHECKLIST.md"), `${lines.join("\n")}\n`);

console.log(`\nM1 coverage: ${have}/${total}. Checklist: docs/ART_CHECKLIST.md`);
const unknown = Object.entries(art).flatMap(([dir, o]) =>
  Object.keys(o).filter((n) => !names(dir).includes(n)),
);
if (unmatched.length) console.log(`No match, skipped: ${unmatched.join(", ")}`);
if (unknown.length) console.log(`Not a known name: ${unknown.join(", ")}`);
