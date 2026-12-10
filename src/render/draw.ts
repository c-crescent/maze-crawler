/** Phaser's polygon calls are typed for Vector2 but only read x and y. */

import type Phaser from "phaser";
import type { Point } from "./layout";

export function fillPoly(g: Phaser.GameObjects.Graphics, pts: readonly Point[]): void {
  g.fillPoints(pts as unknown as Phaser.Math.Vector2[], true);
}

export function strokePoly(
  g: Phaser.GameObjects.Graphics,
  pts: readonly Point[],
  closed = true,
): void {
  g.strokePoints(pts as unknown as Phaser.Math.Vector2[], closed);
}
