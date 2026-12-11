/**
 * The board camera (TECH.md "Screens"): fitted to the clear area between the
 * panels, pinch zoom from fitted up to 2×, drag to pan when zoomed, mouse
 * wheel zoom on desktop. A touch that moves less than TAP_SLOP is a tap.
 *
 * The canvas runs at device pixels (see main.tsx), so the panel insets and
 * the tap slop, which are CSS px, are scaled by devicePixelRatio here.
 */

import type Phaser from "phaser";
import type { Game } from "../app/game";
import {
  clampCenter,
  clampZoom,
  fitZoom,
  type Point,
  pinch,
  type Rect,
  screenToWorld,
  TAP_SLOP,
} from "./layout";

interface Touch {
  id: number;
  start: Point;
  now: Point;
}

export class BoardCamera {
  private board: Rect = { x: 0, y: 0, w: 1, h: 1 };
  private view: Rect = { x: 0, y: 0, w: 1, h: 1 };
  private fitted = 1;
  private zoom = 1;
  private center: Point = { x: 0, y: 0 };
  private touches = new Map<number, Touch>();
  /** Set once a gesture pans or pinches, so its release isn't a tap. */
  private moved = false;
  private pinchStart: { zoom: number; center: Point; mid: Point; distance: number } | null = null;
  private panStart: { center: Point; at: Point } | null = null;
  private unsubscribe: () => void;

  constructor(
    private scene: Phaser.Scene,
    private ctl: Game,
    private opts: { zoomable: boolean; onTap: (world: Point) => void },
  ) {
    const input = scene.input;
    input.addPointer(1);
    input.on("pointerdown", this.down, this);
    input.on("pointermove", this.move, this);
    input.on("pointerup", this.up, this);
    input.on("pointerupoutside", this.up, this);
    input.on("wheel", this.wheel, this);
    scene.scale.on("resize", this.layout, this);
    this.unsubscribe = ctl.view.subscribe(() => this.layout());
    scene.events.once("shutdown", () => this.destroy());
  }

  private destroy(): void {
    this.unsubscribe();
    this.scene.scale.off("resize", this.layout, this);
  }

  /** A new board: refit and recenter. */
  setBoard(board: Rect): void {
    this.board = board;
    this.layout();
    this.zoom = this.fitted;
    this.center = { x: board.x + board.w / 2, y: board.y + board.h / 2 };
    this.apply();
  }

  /** The screen changed size or the panels moved: refit, keeping the zoom level relative to fitted. */
  layout(): void {
    const dpr = window.devicePixelRatio || 1;
    const { insets } = this.ctl.view.get();
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const x = Math.round(insets.left * dpr);
    const y = Math.round(insets.top * dpr);
    this.view = {
      x,
      y,
      w: Math.max(1, width - x - Math.round(insets.right * dpr)),
      h: Math.max(1, height - y - Math.round(insets.bottom * dpr)),
    };
    const ratio = this.zoom / this.fitted;
    this.fitted = fitZoom(this.board, this.view);
    this.zoom = clampZoom(this.fitted * ratio, this.fitted);
    this.apply();
  }

  private viewCenter(): Point {
    return { x: this.view.x + this.view.w / 2, y: this.view.y + this.view.h / 2 };
  }

  private apply(): void {
    if (!this.opts.zoomable) this.zoom = this.fitted;
    this.center = clampCenter(this.center, this.zoom, this.board, this.view);
    const cam = this.scene.cameras.main;
    cam.setViewport(this.view.x, this.view.y, this.view.w, this.view.h);
    cam.setZoom(this.zoom);
    cam.centerOn(this.center.x, this.center.y);
  }

  /** Pans, only if needed, so a world point (the keyboard cursor) stays on screen when zoomed in. */
  reveal(p: Point, margin: number): void {
    const halfW = this.view.w / this.zoom / 2 - margin;
    const halfH = this.view.h / this.zoom / 2 - margin;
    const dx = p.x - this.center.x;
    const dy = p.y - this.center.y;
    const sx = Math.abs(dx) > halfW ? dx - Math.sign(dx) * Math.max(0, halfW) : 0;
    const sy = Math.abs(dy) > halfH ? dy - Math.sign(dy) * Math.max(0, halfH) : 0;
    if (sx === 0 && sy === 0) return;
    this.center = { x: this.center.x + sx, y: this.center.y + sy };
    this.apply();
  }

  /** Text and lines drawn in world space are scaled by this. */
  get scale(): number {
    return this.zoom;
  }

  private inView(p: Point): boolean {
    const v = this.view;
    return p.x >= v.x && p.y >= v.y && p.x <= v.x + v.w && p.y <= v.y + v.h;
  }

  private down(pointer: Phaser.Input.Pointer): void {
    const p = { x: pointer.x, y: pointer.y };
    if (this.touches.size === 0) {
      if (!this.inView(p)) return;
      this.moved = false;
    }
    this.touches.set(pointer.id, { id: pointer.id, start: p, now: p });
    this.panStart = null;
    this.pinchStart = null;
    if (this.touches.size >= 2) {
      this.moved = true;
      const [a, b] = [...this.touches.values()] as [Touch, Touch];
      this.pinchStart = {
        zoom: this.zoom,
        center: { ...this.center },
        mid: { x: (a.now.x + b.now.x) / 2, y: (a.now.y + b.now.y) / 2 },
        distance: Math.hypot(a.now.x - b.now.x, a.now.y - b.now.y),
      };
    }
  }

  private move(pointer: Phaser.Input.Pointer): void {
    const t = this.touches.get(pointer.id);
    if (!t) return;
    t.now = { x: pointer.x, y: pointer.y };
    const dpr = window.devicePixelRatio || 1;
    if (this.touches.size >= 2 && this.pinchStart) {
      if (!this.opts.zoomable) return;
      const [a, b] = [...this.touches.values()] as [Touch, Touch];
      const r = pinch(
        this.pinchStart,
        {
          mid: { x: (a.now.x + b.now.x) / 2, y: (a.now.y + b.now.y) / 2 },
          distance: Math.hypot(a.now.x - b.now.x, a.now.y - b.now.y),
        },
        this.viewCenter(),
        this.fitted,
      );
      this.zoom = r.zoom;
      this.center = r.center;
      this.apply();
      return;
    }
    if (this.touches.size !== 1) return;
    if (!this.moved && Math.hypot(t.now.x - t.start.x, t.now.y - t.start.y) > TAP_SLOP * dpr) {
      this.moved = true;
      this.panStart = { center: { ...this.center }, at: t.now };
    }
    if (this.panStart && this.opts.zoomable) {
      this.center = {
        x: this.panStart.center.x - (t.now.x - this.panStart.at.x) / this.zoom,
        y: this.panStart.center.y - (t.now.y - this.panStart.at.y) / this.zoom,
      };
      this.apply();
    }
  }

  private up(pointer: Phaser.Input.Pointer): void {
    const t = this.touches.get(pointer.id);
    if (!t) return;
    this.touches.delete(pointer.id);
    if (this.touches.size === 0) {
      const wasTap = !this.moved;
      this.moved = false;
      this.panStart = null;
      this.pinchStart = null;
      if (wasTap)
        this.opts.onTap(screenToWorld(t.start, this.center, this.zoom, this.viewCenter()));
      return;
    }
    // One finger left after a pinch: carry on as a pan from here.
    const rest = [...this.touches.values()][0] as Touch;
    this.pinchStart = null;
    this.panStart = { center: { ...this.center }, at: rest.now };
  }

  private wheel(pointer: Phaser.Input.Pointer, _objects: unknown, _dx: number, dy: number): void {
    if (!this.opts.zoomable) return;
    const p = { x: pointer.x, y: pointer.y };
    if (!this.inView(p)) return;
    const vc = this.viewCenter();
    const world = screenToWorld(p, this.center, this.zoom, vc);
    this.zoom = clampZoom(this.zoom * (dy > 0 ? 0.9 : 1.1), this.fitted);
    this.center = { x: world.x - (p.x - vc.x) / this.zoom, y: world.y - (p.y - vc.y) / this.zoom };
    this.apply();
  }
}
