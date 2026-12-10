/** A unit's token: a disc in its force's color, ringed by side, with a label, HP bar, and statuses. */

import type Phaser from "phaser";
import type { BattleState, StatusId, Unit } from "../core/battle/types";
import { effMaxHp } from "../core/battle/units";
import { FORM_NAMES, unitToken } from "../ui/battle/names";
import { unitArtKey } from "./art";
import { idToPixel } from "./layout";
import { COLORS, FORCE_COLORS } from "./palette";

const RADIUS = 21;
const BAR_W = 38;

const STATUS_TAGS: Record<StatusId, string> = {
  burning: "BRN",
  poisoned: "PSN",
  slowed: "SLW",
  rooted: "ROOT",
  stunned: "STUN",
  exposed: "EXP",
  weakened: "WEAK",
  blinded: "BLND",
  guarded: "GRD",
  warded: "WARD",
  regenerating: "REGN",
  hastened: "HST",
};

/** World text drawn sharp at up to this camera zoom (the canvas is at device pixels). */
export const TEXT_RESOLUTION = 3;

export class UnitSprite {
  readonly container: Phaser.GameObjects.Container;
  private disc: Phaser.GameObjects.Graphics;
  private art: Phaser.GameObjects.Image;
  private bar: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private tags: Phaser.GameObjects.Text;
  private maxHp = 1;
  private side: Unit["side"] = "party";

  constructor(
    private scene: Phaser.Scene,
    state: BattleState,
    u: Unit,
  ) {
    this.disc = scene.add.graphics();
    this.art = scene.add.image(0, 0, "__DEFAULT").setVisible(false);
    this.bar = scene.add.graphics();
    this.label = scene.add
      .text(0, -1, "", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setResolution(TEXT_RESOLUTION);
    this.tags = scene.add
      .text(0, RADIUS + 13, "", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "9px",
        color: COLORS.text,
      })
      .setOrigin(0.5, 0)
      .setResolution(TEXT_RESOLUTION);
    this.container = scene.add.container(0, 0, [
      this.disc,
      this.art,
      this.bar,
      this.label,
      this.tags,
    ]);
    this.sync(state, u);
  }

  /** Redraws from the unit as the state has it. */
  sync(state: BattleState, u: Unit, active = false): void {
    const p = idToPixel(u.pos);
    this.container
      .setPosition(p.x, p.y)
      .setAlpha(u.alive ? 1 : 0)
      .setScale(1);
    this.side = u.side;
    this.maxHp = effMaxHp(u);
    const d = this.disc;
    d.clear();
    if (active) {
      d.lineStyle(4, COLORS.active, 1);
      d.strokeCircle(0, 0, RADIUS + 5);
    }
    const key = unitArtKey(this.scene, u);
    if (key) {
      // Temporary art replaces the disc and its letter; the side ring stays.
      const img = this.art.setTexture(key).setVisible(true);
      img.setScale(Math.min((2 * RADIUS + 6) / img.width, (2 * RADIUS + 6) / img.height));
    } else {
      this.art.setVisible(false);
      d.fillStyle(FORCE_COLORS[u.force], 1);
      d.fillCircle(0, 0, RADIUS);
    }
    d.lineStyle(3, u.side === "party" ? COLORS.party : COLORS.enemy, 1);
    d.strokeCircle(0, 0, RADIUS);
    this.label.setText(key ? "" : unitToken(state, u));
    this.setHp(u.hp);
    const tags = (Object.keys(u.statuses) as StatusId[]).map((s) => STATUS_TAGS[s]);
    if (u.form) tags.unshift(FORM_NAMES[u.form].toUpperCase());
    this.tags.setText(tags.join(" "));
  }

  setHp(hp: number): void {
    const b = this.bar;
    const y = RADIUS + 4;
    const frac = Math.max(0, Math.min(1, hp / Math.max(1, this.maxHp)));
    b.clear();
    b.fillStyle(COLORS.hpBack, 0.8);
    b.fillRect(-BAR_W / 2 - 1, y - 1, BAR_W + 2, 7);
    b.fillStyle(this.side === "party" ? COLORS.hpParty : COLORS.hpEnemy, 1);
    b.fillRect(-BAR_W / 2, y, BAR_W * frac, 5);
  }

  destroy(): void {
    this.container.destroy();
  }
}
