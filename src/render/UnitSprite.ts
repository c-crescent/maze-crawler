/**
 * A unit's token. Units with an animated sprite (docs/SPRITES.md) stand on a flat ellipse in their
 * side's color, with a pale halo the engine draws; the rest are a disc in their force's color (or
 * their round art), ringed by side. Every unit has an HP bar and status tags, drawn in an overlay
 * above all the bodies, which are sorted by y so nearer units stand in front.
 */

import Phaser from "phaser";
import type { BattleState, StatusId, Unit } from "../core/battle/types";
import { effMaxHp } from "../core/battle/units";
import { FORM_NAMES, unitToken } from "../ui/battle/names";
import { unitArtKey } from "./art";
import { idToPixel } from "./layout";
import { COLORS, FORCE_COLORS } from "./palette";
import { haloKey, spriteInfo, spriteKey, unitSpriteName } from "./sprites";

const RADIUS = 21;
const BAR_W = 38;
/** Where a sprite's feet stand, below the hex center, so the figure overhangs the hex less. */
const FEET_Y = 6;
const HALO_ALPHA = 0.4;
/** Bodies sort between these depths by y; the overlay (HP, tags) sits above them all. */
const BODY_DEPTH = 5;
const OVERLAY_DEPTH = 7;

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

type Anim = "idle" | "walk" | "attack" | "hit" | "guard";

/** Whether this unit is guarding anyone (itself with Guard, or its neighbors with Bulwark). */
const isGuarding = (state: BattleState, u: Unit) =>
  state.units.some((o) => o.alive && o.statuses.guarded?.until === u.id);

export class UnitSprite {
  /** The body: ground mark, figure or art, and the disc's letter. Tweens move this. */
  readonly container: Phaser.GameObjects.Container;
  private overlay: Phaser.GameObjects.Container;
  private disc: Phaser.GameObjects.Graphics;
  private art: Phaser.GameObjects.Image;
  private bar: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private tags: Phaser.GameObjects.Text;
  private figure: Phaser.GameObjects.Sprite | null = null;
  private halo: Phaser.GameObjects.Sprite | null = null;
  private spriteName: string | null = null;
  private maxHp = 1;
  private side: Unit["side"] = "party";
  /** 1 faces right (as drawn), -1 left. Kept between syncs: a unit faces where it last turned. */
  private facing: 1 | -1;
  private guarding = false;
  private barY = RADIUS + 4;

  constructor(
    private scene: Phaser.Scene,
    state: BattleState,
    u: Unit,
  ) {
    this.facing = u.side === "enemy" ? -1 : 1;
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
    this.container = scene.add.container(0, 0, [this.disc, this.art, this.label]);
    this.overlay = scene.add.container(0, 0, [this.bar, this.tags]).setDepth(OVERLAY_DEPTH);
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
    this.guarding = isGuarding(state, u);
    const name = unitSpriteName(this.scene, u);
    if (name !== this.spriteName) this.setFigure(name);
    const d = this.disc;
    d.clear();
    const sideColor = u.side === "party" ? COLORS.party : COLORS.enemy;
    let key: string | null = null;
    if (this.figure && this.halo) {
      // The ground mark says whose unit it is; the active unit's mark and halo turn gold.
      d.fillStyle(sideColor, 0.35);
      d.fillEllipse(0, FEET_Y - 1, 38, 13);
      d.lineStyle(active ? 3 : 2, active ? COLORS.active : sideColor, 1);
      d.strokeEllipse(0, FEET_Y - 1, 38, 13);
      this.halo.setTint(active ? COLORS.active : 0xffffff).setAlpha(active ? 0.8 : HALO_ALPHA);
      this.art.setVisible(false);
      // Back to its resting pose unless it is mid-attack or mid-flinch (those finish first).
      const current = this.figure.anims.currentAnim?.key;
      if (!this.figure.anims.isPlaying || (current !== "attack" && current !== "hit")) this.rest();
    } else {
      if (active) {
        d.lineStyle(4, COLORS.active, 1);
        d.strokeCircle(0, 0, RADIUS + 5);
      }
      key = unitArtKey(this.scene, u);
      if (key) {
        // Temporary art replaces the disc and its letter, cropped to a circle inside the side ring.
        const img = this.art.setTexture(key).setVisible(true);
        img.setScale((2 * RADIUS) / img.width);
      } else {
        this.art.setVisible(false);
        d.fillStyle(FORCE_COLORS[u.force], 1);
        d.fillCircle(0, 0, RADIUS);
      }
      d.lineStyle(3, sideColor, 1);
      d.strokeCircle(0, 0, RADIUS);
    }
    this.label.setText(key || this.figure ? "" : unitToken(state, u));
    // A sprite's bar sits just under its ground mark; a disc's, under the disc.
    this.barY = this.figure ? FEET_Y + 9 : RADIUS + 4;
    this.tags.setY(this.barY + 9);
    this.setHp(u.hp);
    const tags = (Object.keys(u.statuses) as StatusId[]).map((s) => STATUS_TAGS[s]);
    if (u.form) tags.unshift(FORM_NAMES[u.form].toUpperCase());
    this.tags.setText(tags.join(" "));
    this.follow();
  }

  private setFigure(name: string | null): void {
    this.figure?.destroy();
    this.halo?.destroy();
    this.figure = this.halo = null;
    this.spriteName = name;
    if (!name) return;
    const info = spriteInfo(name);
    const ox = info.anchor[0] / info.cell[0];
    const oy = info.anchor[1] / info.cell[1];
    const halo = this.scene.add.sprite(0, FEET_Y, haloKey(name), "0").setOrigin(ox, oy);
    const figure = this.scene.add.sprite(0, FEET_Y, spriteKey(name), "0").setOrigin(ox, oy);
    // Animations belong to this sprite: tag names repeat across units.
    figure.anims.createFromAseprite(spriteKey(name));
    const match = (_a: unknown, frame: Phaser.Animations.AnimationFrame) =>
      halo.setFrame(frame.textureFrame);
    figure.on(Phaser.Animations.Events.ANIMATION_START, match);
    figure.on(Phaser.Animations.Events.ANIMATION_UPDATE, match);
    figure.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.rest());
    this.container.addAt([halo, figure], 1);
    this.figure = figure;
    this.halo = halo;
    this.face(this.facing);
  }

  /** Whether this unit draws as an animated sprite. */
  get animated(): boolean {
    return this.figure !== null;
  }

  /** Milliseconds from the start of its attack to the blow landing (0 without one). */
  get impactMs(): number {
    if (!this.spriteName || !this.figure?.anims.exists("attack")) return 0;
    return spriteInfo(this.spriteName).impactMs.attack ?? 0;
  }

  /** Plays an animation, if this sheet has it (a sheet still being drawn may have only some). */
  play(anim: Anim, loop = false): void {
    if (this.figure?.anims.exists(anim))
      this.figure.anims.play({ key: anim, repeat: loop ? -1 : 0 });
  }

  /** The resting pose: braced behind the shield while guarding anyone, else breathing. */
  rest(): void {
    const f = this.figure;
    const anim: Anim = this.guarding && f?.anims.exists("guard") ? "guard" : "idle";
    if (f?.anims.exists(anim)) f.anims.play({ key: anim, repeat: -1 }, true);
  }

  setGuarding(on: boolean): void {
    this.guarding = on;
    this.rest();
  }

  /**
   * Turns toward a point to the left or right. For a point straight above or below, a move keeps
   * the facing, but a blow turns to the side's usual way (party right, enemies left).
   */
  faceToward(x: number, strike = false): void {
    const dx = x - this.container.x;
    if (Math.abs(dx) > 1) this.face(dx > 0 ? 1 : -1);
    else if (strike) this.face(this.side === "enemy" ? -1 : 1);
  }

  private face(dir: 1 | -1): void {
    this.facing = dir;
    if (!this.spriteName) return;
    // A flip mirrors the frame within its own width but keeps the origin where it was, so the
    // anchor is mirrored too: the feet stay on the hex center when the anchor is off the cell's
    // middle (a sword or hammer reaching out on one side).
    const { anchor, cell } = spriteInfo(this.spriteName);
    const ox = anchor[0] / cell[0];
    const oy = anchor[1] / cell[1];
    for (const s of [this.figure, this.halo])
      s?.setFlipX(dir < 0).setOrigin(dir < 0 ? 1 - ox : ox, oy);
  }

  /** Flinches (the hit frame) and flashes white. */
  hit(): void {
    const f = this.figure;
    if (!f) return;
    this.play("hit");
    f.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(90, () => {
      if (f.active) f.setTintMode(Phaser.TintModes.MULTIPLY).clearTint();
    });
  }

  /** Keeps the overlay on the body and the body sorted by y; the scene calls this every frame. */
  follow(): void {
    const c = this.container;
    c.setDepth(BODY_DEPTH + c.y / 100000);
    this.overlay.setPosition(c.x, c.y).setAlpha(c.alpha);
  }

  setHp(hp: number): void {
    const b = this.bar;
    const y = this.barY;
    const frac = Math.max(0, Math.min(1, hp / Math.max(1, this.maxHp)));
    b.clear();
    b.fillStyle(COLORS.hpBack, 0.8);
    b.fillRect(-BAR_W / 2 - 1, y - 1, BAR_W + 2, 7);
    b.fillStyle(this.side === "party" ? COLORS.hpParty : COLORS.hpEnemy, 1);
    b.fillRect(-BAR_W / 2, y, BAR_W * frac, 5);
  }

  destroy(): void {
    this.container.destroy();
    this.overlay.destroy();
  }
}
