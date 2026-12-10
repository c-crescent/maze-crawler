/** Temporary unit art (npm run art): a form's art wins over its kind's; a unit with none is a disc. */

import type Phaser from "phaser";
import type { Unit } from "../core/battle/types";
import { UNIT_ART } from "./art.generated";

const textureKey = (name: string) => `unit-art:${name}`;

export function loadUnitArt(scene: Phaser.Scene): void {
  const base = `${import.meta.env.BASE_URL}art/units/`;
  for (const [name, file] of Object.entries(UNIT_ART)) {
    if (!scene.textures.exists(textureKey(name))) scene.load.image(textureKey(name), base + file);
  }
}

const ROUND_PX = 128;

/** A circular, cover-cropped copy of a loaded texture (made once), so the token's art sits inside its ring. */
function roundTexture(scene: Phaser.Scene, name: string): string {
  const key = `${textureKey(name)}:round`;
  if (scene.textures.exists(key)) return key;
  const src = scene.textures.get(textureKey(name)).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const canvas = scene.textures.createCanvas(key, ROUND_PX, ROUND_PX);
  if (!canvas) return textureKey(name);
  const ctx = canvas.getContext();
  const fit = Math.max(ROUND_PX / src.width, ROUND_PX / src.height);
  const w = src.width * fit;
  const h = src.height * fit;
  ctx.beginPath();
  ctx.arc(ROUND_PX / 2, ROUND_PX / 2, ROUND_PX / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(src, (ROUND_PX - w) / 2, (ROUND_PX - h) / 2, w, h);
  canvas.refresh();
  return key;
}

/** The texture to draw for this unit (cropped to a circle), or null. */
export function unitArtKey(scene: Phaser.Scene, u: Unit): string | null {
  for (const name of [u.form, u.kind]) {
    if (name && UNIT_ART[name] && scene.textures.exists(textureKey(name))) {
      return roundTexture(scene, name);
    }
  }
  return null;
}
