/**
 * The battle board (TECH.md "Screens"): hexes, tokens, intents, and the tap
 * flow's highlights. It only reads state: each batch of events plays as short
 * tweens (about 0.25 s each), then the board is redrawn from the final state,
 * so a skip or a reload just shows where things ended up.
 */

import Phaser from "phaser";
import type { Game, Playback, View } from "../app/game";
import { resolveLayout } from "../app/settings";
import type { BattleEvent } from "../core/battle/commands";
import { type HexId, hexId } from "../core/battle/hex";
import { movePath } from "../core/battle/moves";
import type { BattleState, Unit, UnitId } from "../core/battle/types";
import { unitReach } from "../ui/battle/inspect";
import { aimStep } from "../ui/battle/keys";
import { STATUS_NAMES } from "../ui/battle/names";
import { viewSelection } from "../ui/battle/selection";
import { loadUnitArt } from "./art";
import { BoardCamera } from "./BoardCamera";
import { fillPoly, strokePoly } from "./draw";
import { boardBounds, HEX_SIZE, hexCorners, idToPixel, type Point, pixelToHex } from "./layout";
import { COLORS } from "./palette";
import { loadUnitSprites, prepareUnitSprites } from "./sprites";
import { TEXT_RESOLUTION, UnitSprite } from "./UnitSprite";

const STEP_MS = 250;
/** An animated unit walks one stride per hex: half its walk cycle (4 frames of 160 ms). */
const WALK_HEX_MS = 320;

export class BattleScene extends Phaser.Scene {
  private cam!: BoardCamera;
  private tiles!: Phaser.GameObjects.Graphics;
  private marks!: Phaser.GameObjects.Graphics;
  /** The keyboard cursor, pulsing above the tiles and marks but under the units, so a figure is never crossed by it. */
  private cursor!: Phaser.GameObjects.Graphics;
  private fx!: Phaser.GameObjects.Container;
  private sprites = new Map<UnitId, UnitSprite>();
  private shown: BattleState | null = null;
  private mapKey = "";
  private playing = false;

  constructor(private ctl: Game) {
    super({ key: "battle" });
  }

  preload(): void {
    loadUnitArt(this);
    loadUnitSprites(this);
  }

  override update(): void {
    for (const s of this.sprites.values()) s.follow();
  }

  create(): void {
    prepareUnitSprites(this);
    this.tiles = this.add.graphics().setDepth(0);
    this.marks = this.add.graphics().setDepth(1);
    this.cursor = this.add.graphics().setDepth(4);
    this.tweens.add({
      targets: this.cursor,
      alpha: 0.45,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.fx = this.add.container(0, 0).setDepth(10);
    this.sprites = new Map();
    this.shown = null;
    this.mapKey = "";
    this.playing = false;
    this.cam = new BoardCamera(this, this.ctl, { zoomable: true, onTap: (p) => this.tap(p) });
    this.ctl.setPlayer((events, before, after) => this.play(events, before, after));
    const unsubscribe = this.ctl.view.subscribe((v) => this.onView(v));
    // Auto layout follows the screen's shape, so the cursor follows it too.
    const shape = window.matchMedia("(orientation: landscape)");
    const reshape = () => this.drawMarks(this.ctl.view.get());
    shape.addEventListener("change", reshape);
    this.events.once("shutdown", () => {
      unsubscribe();
      shape.removeEventListener("change", reshape);
      this.ctl.setPlayer(null);
    });
    this.onView(this.ctl.view.get());
  }

  private onView(v: View): void {
    if (!v.battle) return;
    if (v.battle !== this.shown && !this.playing && !v.playing) this.syncAll(v.battle);
    this.drawMarks(v);
  }

  private tap(world: Point): void {
    this.ctl.tapBattleHex(hexId(pixelToHex(world)));
  }

  // Drawing from state.

  private syncAll(b: BattleState): void {
    const key = `${b.room}|${b.map.shape}|${Object.keys(b.map.tiles).join(";")}`;
    if (key !== this.mapKey) {
      this.mapKey = key;
      this.drawTiles(b);
      this.cam.setBoard(boardBounds(Object.keys(b.map.tiles) as HexId[]));
    }
    const seen = new Set<UnitId>();
    for (const u of b.units) {
      seen.add(u.id);
      let s = this.sprites.get(u.id);
      if (!s) {
        s = new UnitSprite(this, b, u);
        this.sprites.set(u.id, s);
      }
      s.sync(b, u, b.active === u.id);
    }
    for (const [id, s] of this.sprites) {
      if (!seen.has(id)) {
        s.destroy();
        this.sprites.delete(id);
      }
    }
    this.shown = b;
  }

  private drawTiles(b: BattleState): void {
    const g = this.tiles;
    g.clear();
    for (const [id, terrain] of Object.entries(b.map.tiles) as [HexId, string][]) {
      const c = idToPixel(id);
      const pts = hexCorners(c, HEX_SIZE - 1);
      const fill =
        terrain === "pillar" ? COLORS.pillar : terrain === "rubble" ? COLORS.rubble : COLORS.floor;
      g.fillStyle(fill, 1);
      fillPoly(g, pts);
      g.lineStyle(
        terrain === "pillar" ? 3 : 1.5,
        terrain === "pillar" ? COLORS.pillarEdge : COLORS.floorEdge,
        1,
      );
      strokePoly(g, pts);
      if (terrain === "rubble") {
        g.fillStyle(COLORS.rubbleDot, 1);
        for (const [dx, dy] of [
          [-9, -6],
          [7, -9],
          [10, 6],
          [-6, 9],
          [0, 0],
        ] as const) {
          g.fillCircle(c.x + dx, c.y + dy, 3);
        }
      }
    }
  }

  private colorFor(b: BattleState, hex: HexId): number {
    const active = b.units.find((u) => u.id === b.active);
    const there = b.units.find((u) => u.alive && u.pos === hex);
    if (!there || !active) return COLORS.move;
    return there.side === active.side ? COLORS.friendly : COLORS.hostile;
  }

  /** Targets, picked hexes, the move path, the Snare, and enemy intents. */
  private drawMarks(v: View): void {
    const g = this.marks;
    g.clear();
    this.cursor.clear();
    const b = v.battle;
    if (!b || v.playing || this.playing) return;

    if (b.snare) {
      const c = idToPixel(b.snare);
      g.lineStyle(3, COLORS.snare, 0.9);
      strokePoly(g, [
        { x: c.x, y: c.y - 12 },
        { x: c.x + 12, y: c.y },
        { x: c.x, y: c.y + 12 },
        { x: c.x - 12, y: c.y },
      ]);
    }

    if (b.phase === "fight") {
      for (const u of b.units) {
        const intent = b.intents[u.id];
        if (!u.alive || u.side !== "enemy" || intent?.kind !== "attack") continue;
        const target = b.units.find((t) => t.id === intent.target && t.alive);
        if (target) this.arrow(g, idToPixel(u.pos), idToPixel(target.pos));
      }
    }

    const sel = viewSelection(b, v.selection);
    const inspected = b.units.find((u) => u.id === v.inspect && u.alive);
    // Looking at another unit (not mid-pick): its reach replaces the target highlights.
    const showReach =
      !!inspected && inspected.id !== b.active && !sel.command && v.selection.taps.length === 0;
    if (showReach) this.drawReach(g, b, inspected);
    if (inspected) {
      g.lineStyle(3, COLORS.picked, 0.8);
      strokePoly(g, hexCorners(idToPixel(inspected.pos), HEX_SIZE - 3));
    }
    for (const hex of showReach ? [] : sel.targets) {
      const pts = hexCorners(idToPixel(hex), HEX_SIZE - 4);
      const color = this.colorFor(b, hex);
      g.fillStyle(color, 0.28);
      fillPoly(g, pts);
      g.lineStyle(2, color, 0.9);
      strokePoly(g, pts);
    }
    const cmd = sel.command;
    const active = b.units.find((u) => u.id === b.active);
    this.drawKeyboard(g, v, b, active);
    if (cmd?.type === "Move" && active) {
      const path = [active.pos, ...movePath(b, active, cmd.to)].map((h) => idToPixel(h));
      g.lineStyle(4, COLORS.move, 0.9);
      strokePoly(g, path, false);
    }
    for (const hex of v.selection.taps) {
      g.lineStyle(4, COLORS.picked, 1);
      strokePoly(g, hexCorners(idToPixel(hex), HEX_SIZE - 3));
    }
  }

  /**
   * The keyboard's marks (list layout): the places the controlled unit can
   * move, the choices of a step being aimed, and the cursor itself.
   */
  private drawKeyboard(
    g: Phaser.GameObjects.Graphics,
    v: View,
    b: BattleState,
    active: Unit | undefined,
  ): void {
    const landscape = window.matchMedia("(orientation: landscape)").matches;
    if (resolveLayout(v.settings.layout, landscape) !== "list") return;
    const { kb } = v;
    if (kb.cursor === null || (b.phase !== "fight" && b.phase !== "deploy")) return;
    if (kb.mode === "control" || kb.mode === "list") {
      if (active?.side === "party") {
        g.fillStyle(COLORS.move, 0.16);
        for (const hex of unitReach(b, active).move) {
          fillPoly(g, hexCorners(idToPixel(hex), HEX_SIZE - 4));
        }
      }
    }
    if (kb.mode === "aim" && kb.aim) {
      const step = aimStep(b, kb.aim);
      if (kb.aim.target) {
        g.lineStyle(3, COLORS.hostile, 0.9);
        strokePoly(g, hexCorners(idToPixel(kb.aim.target), HEX_SIZE - 6));
      }
      // Hexes already picked for it (Pounce's landing hex).
      g.lineStyle(4, COLORS.picked, 1);
      for (const hex of kb.aim.pre) strokePoly(g, hexCorners(idToPixel(hex), HEX_SIZE - 3));
      if (step?.kind === "hex") {
        for (const hex of step.hexes) {
          const pts = hexCorners(idToPixel(hex), HEX_SIZE - 4);
          g.fillStyle(COLORS.cursorAim, 0.22);
          fillPoly(g, pts);
          g.lineStyle(2, COLORS.cursorAim, 0.9);
          strokePoly(g, pts);
        }
      }
    }
    const color =
      kb.mode === "aim"
        ? COLORS.cursorAim
        : kb.mode === "browse"
          ? COLORS.cursorBrowse
          : COLORS.cursorControl;
    const c = idToPixel(kb.cursor);
    this.cam.reveal(c, HEX_SIZE * 1.5);
    // A soft halo, the outline, and brackets at the corners: readable on any floor or token.
    const c2 = this.cursor;
    c2.lineStyle(9, color, 0.25);
    strokePoly(c2, hexCorners(c, HEX_SIZE - 1));
    c2.lineStyle(4, color, 1);
    strokePoly(c2, hexCorners(c, HEX_SIZE - 3));
    c2.fillStyle(color, 1);
    for (const p of hexCorners(c, HEX_SIZE - 3)) c2.fillCircle(p.x, p.y, 4.5);
  }

  /** The inspected unit's reach: filled where it can move, ringed where it can attack. */
  private drawReach(g: Phaser.GameObjects.Graphics, b: BattleState, u: Unit): void {
    const reach = unitReach(b, u);
    g.fillStyle(COLORS.move, 0.28);
    for (const hex of reach.move) fillPoly(g, hexCorners(idToPixel(hex), HEX_SIZE - 4));
    g.lineStyle(2, COLORS.hostile, 0.9);
    for (const hex of reach.attack) strokePoly(g, hexCorners(idToPixel(hex), HEX_SIZE - 7));
  }

  private arrow(g: Phaser.GameObjects.Graphics, from: Point, to: Point): void {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    const a = { x: from.x + ux * 24, y: from.y + uy * 24 };
    const b = { x: to.x - ux * 26, y: to.y - uy * 26 };
    g.lineStyle(3, COLORS.intent, 0.55);
    g.lineBetween(a.x, a.y, b.x, b.y);
    g.fillStyle(COLORS.intent, 0.75);
    g.fillTriangle(
      b.x + ux * 8,
      b.y + uy * 8,
      b.x - ux * 6 - uy * 7,
      b.y - uy * 6 + ux * 7,
      b.x - ux * 6 + uy * 7,
      b.y - uy * 6 - ux * 7,
    );
  }

  // Playback.

  private play(events: BattleEvent[], before: BattleState, after: BattleState): Playback {
    this.playing = true;
    this.marks.clear();
    let skipped = false;
    const pending = new Set<() => void>();
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        if (skipped || ms <= 0) return resolve();
        const done = () => {
          pending.delete(done);
          timer.remove(false);
          resolve();
        };
        const timer = this.time.delayedCall(ms, done);
        pending.add(done);
      });

    const run = async () => {
      if (this.shown !== before) this.syncAll(before);
      for (const e of events) {
        if (skipped) break;
        await this.playEvent(e, before, after, wait);
      }
      if (!this.sys.isActive()) return;
      this.tweens.killAll();
      this.fx.removeAll(true);
      this.playing = false;
      this.syncAll(after);
      this.drawMarks(this.ctl.view.get());
    };
    return {
      done: run(),
      skip: () => {
        skipped = true;
        for (const done of [...pending]) done();
      },
    };
  }

  private unitIn(b: BattleState, id: UnitId): Unit | undefined {
    return b.units.find((u) => u.id === id);
  }

  private async playEvent(
    e: BattleEvent,
    before: BattleState,
    after: BattleState,
    wait: (ms: number) => Promise<void>,
  ): Promise<void> {
    const sprite = "unit" in e ? this.sprites.get(e.unit) : undefined;
    switch (e.type) {
      case "Moved":
        if (sprite?.animated) {
          // At walking pace, turning to face each hex as it steps.
          sprite.play("walk", true);
          const ms = e.path.length * WALK_HEX_MS;
          this.slide(sprite, e.path, ms, () => sprite.rest(), true);
          return wait(ms);
        }
        if (sprite) this.slide(sprite, e.path, STEP_MS);
        return wait(STEP_MS);
      case "Pulled":
      case "Knockback":
        if (sprite) {
          if (e.type === "Knockback") sprite.hit();
          this.slide(sprite, e.path, STEP_MS);
        }
        return wait(STEP_MS);
      case "Undone": {
        // Whatever the step changed is back: slide anyone who is now somewhere else.
        for (const u of after.units) {
          const s = this.sprites.get(u.id);
          const was = this.unitIn(before, u.id);
          if (s && was && was.pos !== u.pos) this.slide(s, [u.pos], STEP_MS * 0.6);
        }
        return wait(STEP_MS * 0.6);
      }
      case "Leapt":
        if (sprite) {
          this.slide(sprite, [e.to], STEP_MS);
          this.tweens.add({
            targets: sprite.container,
            scale: 1.25,
            duration: STEP_MS / 2,
            yoyo: true,
          });
        }
        return wait(STEP_MS);
      case "Swapped": {
        const a = this.sprites.get(e.a);
        const b = this.sprites.get(e.b);
        const ua = this.unitIn(before, e.a);
        const ub = this.unitIn(before, e.b);
        if (a && ub) this.slide(a, [ub.pos], STEP_MS);
        if (b && ua) this.slide(b, [ua.pos], STEP_MS);
        return wait(STEP_MS);
      }
      case "Attacked": {
        const a = this.sprites.get(e.attacker);
        const t = this.sprites.get(e.target);
        if (a && t) {
          // An animated attacker winds up first: the lunge and the target's hit wait for the
          // frame where its blow lands.
          const impact = this.windUp(a, t.container.x);
          t.faceToward(a.container.x);
          const c = a.container;
          const share = a.animated ? 0.15 : 0.3;
          const dx = (t.container.x - c.x) * share;
          const dy = (t.container.y - c.y) * share;
          this.tweens.add({
            targets: c,
            x: c.x + dx,
            y: c.y + dy,
            delay: Math.max(0, impact - 60),
            duration: a.animated ? 80 : 100,
            yoyo: true,
          });
          await wait(impact);
          if (!e.hit) this.float(t.container, "Miss", COLORS.text, 15);
        }
        return wait(e.hit ? 120 : STEP_MS);
      }
      case "AbilityUsed": {
        if (!sprite?.animated) return;
        if (this.unitIn(before, e.unit)?.pos === e.target) {
          // Cast on itself: Bulwark braces behind the shield for the allies it now guards.
          if (after.units.some((o) => o.statuses.guarded?.until === e.unit)) {
            sprite.setGuarding(true);
            return wait(150);
          }
          return;
        }
        return wait(this.windUp(sprite, idToPixel(e.target).x));
      }
      case "Guarded":
        if (!sprite?.animated) return;
        sprite.setGuarding(true);
        return wait(150);
      case "Damaged":
        if (sprite) {
          sprite.setHp(e.hp);
          if (sprite.animated) sprite.hit();
          else this.flashAt(sprite.container);
          const text = e.crit ? `${e.amount}!` : `${e.amount}`;
          this.float(
            sprite.container,
            e.amount > 0 ? `-${text}` : "0",
            COLORS.damage,
            e.crit ? 24 : 19,
          );
        }
        return wait(STEP_MS);
      case "Healed":
        if (sprite) {
          sprite.setHp(e.hp);
          this.float(sprite.container, `+${e.amount}`, COLORS.heal, 19);
        }
        return wait(STEP_MS * 0.8);
      case "HpLost":
        if (sprite) {
          sprite.setHp(e.hp);
          this.float(sprite.container, `-${e.amount}`, COLORS.loss, 19);
        }
        return wait(STEP_MS * 0.8);
      case "StatusApplied":
        if (sprite) this.float(sprite.container, STATUS_NAMES[e.status], COLORS.info, 13);
        return wait(120);
      case "Vented":
        if (sprite) this.float(sprite.container, "Vent!", COLORS.info, 15);
        return wait(150);
      case "SnareTriggered":
        if (sprite) this.float(sprite.container, "Snare!", COLORS.info, 15);
        return wait(150);
      case "Shifted":
      case "WeaponSwapped": {
        const u = this.unitIn(after, e.unit);
        if (sprite && u) sprite.sync(after, u, after.active === u.id);
        return wait(150);
      }
      case "Died":
      case "Crumbled":
        if (sprite) {
          sprite.play("hit");
          this.tweens.add({ targets: sprite.container, alpha: 0, scale: 0.6, duration: STEP_MS });
        }
        return wait(STEP_MS);
      case "Raised": {
        const u = this.unitIn(after, e.unit);
        if (u && !this.sprites.has(u.id)) {
          const s = new UnitSprite(this, after, u);
          s.container.setAlpha(0);
          this.sprites.set(u.id, s);
          this.tweens.add({ targets: s.container, alpha: 1, duration: STEP_MS });
        }
        return wait(STEP_MS);
      }
      case "RoundStarted":
        this.banner(`Round ${e.round}`);
        return wait(450);
      case "TurnStarted": {
        // Show whose turn it is while enemies act.
        const u = this.unitIn(after, e.unit) ?? this.unitIn(before, e.unit);
        if (u && u.side === "enemy" && sprite) {
          this.flashAt(sprite.container, COLORS.active);
          return wait(150);
        }
        return;
      }
      default:
        return;
    }
  }

  /** Turns an animated unit toward x and starts its attack; returns the ms until the blow lands. */
  private windUp(sprite: UnitSprite, x: number): number {
    if (!sprite.animated) return 0;
    sprite.faceToward(x, true);
    sprite.play("attack");
    return sprite.impactMs;
  }

  private slide(
    sprite: UnitSprite,
    path: readonly HexId[],
    total: number,
    onComplete?: () => void,
    walking = false,
  ): void {
    if (path.length === 0) return;
    const each = total / path.length;
    this.tweens.chain({
      targets: sprite.container,
      tweens: path.map((h) => {
        const p = idToPixel(h);
        return {
          x: p.x,
          y: p.y,
          duration: each,
          ease: walking ? "Linear" : "Sine.easeInOut",
          onStart: walking ? () => sprite.faceToward(p.x) : undefined,
        };
      }),
      onComplete,
    });
  }

  private flashAt(at: Phaser.GameObjects.Container, color = 0xffffff): void {
    const ring = this.add.graphics({ x: at.x, y: at.y });
    ring.fillStyle(color, 0.8);
    ring.fillCircle(0, 0, 22);
    this.fx.add(ring);
    this.tweens.add({ targets: ring, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
  }

  private float(at: Phaser.GameObjects.Container, text: string, color: string, size: number): void {
    const stacked = this.fx.list.filter(
      (o) => o instanceof Phaser.GameObjects.Text && o.getData("at") === at,
    );
    const t = this.add
      .text(at.x, at.y - 30 - stacked.length * 16, text, {
        fontFamily: "system-ui, sans-serif",
        fontSize: `${size}px`,
        fontStyle: "bold",
        color,
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setResolution(TEXT_RESOLUTION)
      .setData("at", at);
    this.fx.add(t);
    this.tweens.add({
      targets: t,
      y: t.y - 26,
      alpha: 0,
      delay: 250,
      duration: 650,
      onComplete: () => t.destroy(),
    });
  }

  private banner(text: string): void {
    const cam = this.cameras.main;
    const t = this.add
      .text(cam.midPoint.x, cam.midPoint.y, text, {
        fontFamily: "system-ui, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: COLORS.info,
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setResolution(TEXT_RESOLUTION)
      .setScale((window.devicePixelRatio || 1) / this.cam.scale);
    this.fx.add(t);
    this.tweens.add({
      targets: t,
      alpha: 0,
      delay: 300,
      duration: 300,
      onComplete: () => t.destroy(),
    });
  }
}
