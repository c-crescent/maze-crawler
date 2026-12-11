/**
 * Animated unit sprites (docs/SPRITES.md "Runtime"): loading the sheets, pixel-art filtering, and
 * the halo the engine draws around each figure so it separates from the dark floor.
 */

import Phaser from "phaser";
import type { Unit } from "../core/battle/types";
import { UNIT_SPRITES, type UnitSpriteInfo } from "./sprites.generated";

export const spriteKey = (name: string) => `unit-sprite:${name}`;
/** A white copy of each frame's 1-pixel rim just outside the figure, tinted and faded at draw time. */
export const haloKey = (name: string) => `${spriteKey(name)}:halo`;

export function loadUnitSprites(scene: Phaser.Scene): void {
  const base = `${import.meta.env.BASE_URL}art/sprites/`;
  for (const [name, info] of Object.entries(UNIT_SPRITES)) {
    if (!scene.textures.exists(spriteKey(name))) {
      scene.load.aseprite(spriteKey(name), base + info.image, base + info.atlas);
    }
  }
}

/**
 * Smooth pixel art keeps pixels square at a fractional zoom. It needs shader derivatives (WebGL 2,
 * or WebGL 1's extension); without them, and on Canvas, the sheet falls back to nearest.
 */
function canSmooth(scene: Phaser.Scene): boolean {
  const r = scene.game.renderer;
  if (r.type !== Phaser.WEBGL) return false;
  const webgl = r as Phaser.Renderer.WebGL.WebGLRenderer;
  const gl = webgl.gl as WebGLRenderingContext | WebGL2RenderingContext;
  return (
    (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) ||
    !!webgl.standardDerivativesExtension
  );
}

/** Runs once the sheets have loaded: filtering, and each sheet's halo texture. */
export function prepareUnitSprites(scene: Phaser.Scene): void {
  const smooth = canSmooth(scene);
  for (const name of Object.keys(UNIT_SPRITES)) {
    if (!scene.textures.exists(spriteKey(name))) continue;
    if (!scene.textures.exists(haloKey(name))) makeHalo(scene, name);
    for (const key of [spriteKey(name), haloKey(name)]) {
      const tex = scene.textures.get(key);
      if (smooth) tex.setSmoothPixelArt(true);
      else tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }
}

/** Every clear pixel touching the figure (4-way), inside the same frame, becomes white. */
function makeHalo(scene: Phaser.Scene, name: string): void {
  const src = scene.textures.get(spriteKey(name));
  const img = src.getSourceImage() as CanvasImageSource & { width: number; height: number };
  const { width: w, height: h } = img;
  const read = document.createElement("canvas");
  read.width = w;
  read.height = h;
  const rctx = read.getContext("2d", { willReadFrequently: true });
  const out = scene.textures.createCanvas(haloKey(name), w, h);
  if (!rctx || !out) return;
  rctx.drawImage(img, 0, 0);
  const alpha = rctx.getImageData(0, 0, w, h).data;
  const ctx = out.getContext();
  const halo = ctx.createImageData(w, h);
  for (const frameName of src.getFrameNames()) {
    const f = src.get(frameName);
    const x0 = f.cutX;
    const y0 = f.cutY;
    const x1 = x0 + f.cutWidth;
    const y1 = y0 + f.cutHeight;
    const solid = (x: number, y: number) =>
      x >= x0 && x < x1 && y >= y0 && y < y1 && (alpha[(y * w + x) * 4 + 3] ?? 0) > 0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (solid(x, y)) continue;
        if (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1)) {
          halo.data.set([255, 255, 255, 255], (y * w + x) * 4);
        }
      }
    }
    out.add(frameName, 0, x0, y0, f.cutWidth, f.cutHeight);
  }
  ctx.putImageData(halo, 0, 0);
  out.refresh();
}

/**
 * The sprite this unit draws with, if that sheet has loaded: its form's, else its kind's with the
 * weapon in hand ("ironclad-warhammer"), else its kind's.
 */
export function unitSpriteName(scene: Phaser.Scene, u: Unit): string | null {
  const armed = u.weapon ? `${u.kind}-${u.weapon.type}` : null;
  for (const name of [u.form, armed, u.kind]) {
    if (name && UNIT_SPRITES[name] && scene.textures.exists(haloKey(name))) return name;
  }
  return null;
}

export function spriteInfo(name: string): UnitSpriteInfo {
  const info = UNIT_SPRITES[name];
  if (!info) throw new Error(`no sprite named ${name}`);
  return info;
}
