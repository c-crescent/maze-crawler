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

/** The texture to draw for this unit, or null. */
export function unitArtKey(scene: Phaser.Scene, u: Unit): string | null {
  for (const name of [u.form, u.kind]) {
    if (name && UNIT_ART[name] && scene.textures.exists(textureKey(name))) return textureKey(name);
  }
  return null;
}
