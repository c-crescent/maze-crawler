/**
 * The maze map (a simple M1 screen; designer, 2026-12-10): the 5×5 grid under
 * fog, the party's room, and its doors. Tap a room through an open door to
 * pick it, then tap it again or Confirm to walk there.
 */

import Phaser from "phaser";
import type { Game, View } from "../app/game";
import { cellView } from "../core/maze/fog";
import { DIRS, type Dir, OPPOSITE, roomId, stepFrom } from "../core/maze/grid";
import type { RoomType } from "../core/maze/types";
import { BoardCamera } from "./BoardCamera";
import type { Point } from "./layout";
import { COLORS, ROOM_COLORS } from "./palette";
import { TEXT_RESOLUTION } from "./UnitSprite";

const CELL = 100;
const ROOM = 72;

const ROOM_LABELS: Record<RoomType, string> = {
  entrance: "Start",
  exit: "Exit",
  battle: "Battle",
  event: "Event",
  rest: "Rest",
  empty: "",
};

const center = (x: number, y: number): Point => ({
  x: x * CELL + CELL / 2,
  y: y * CELL + CELL / 2,
});

export class MazeScene extends Phaser.Scene {
  private cam!: BoardCamera;
  private g!: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];

  constructor(private ctl: Game) {
    super({ key: "maze" });
  }

  create(): void {
    this.g = this.add.graphics();
    this.labels = [];
    this.cam = new BoardCamera(this, this.ctl, { zoomable: false, onTap: (p) => this.tap(p) });
    const size = this.ctl.view.get().run.maze.size;
    this.cam.setBoard({ x: -10, y: -10, w: size * CELL + 20, h: size * CELL + 20 });
    const unsubscribe = this.ctl.view.subscribe((v) => this.draw(v));
    this.events.once("shutdown", unsubscribe);
    this.draw(this.ctl.view.get());
  }

  private tap(p: Point): void {
    const v = this.ctl.view.get();
    const x = Math.floor(p.x / CELL);
    const y = Math.floor(p.y / CELL);
    const dir = DIRS.find((d) => stepFrom(v.run.position, d) === roomId(x, y));
    if (dir) this.ctl.tapMazeDoor(dir);
    else this.ctl.clearMazeTarget();
  }

  private label(p: Point, text: string, size: number, color: string = COLORS.text): void {
    const t = this.add
      .text(p.x, p.y, text, {
        fontFamily: "system-ui, sans-serif",
        fontSize: `${size}px`,
        color,
        align: "center",
      })
      .setOrigin(0.5)
      .setResolution(TEXT_RESOLUTION);
    this.labels.push(t);
  }

  private draw(v: View): void {
    const { maze, position } = v.run;
    const g = this.g;
    g.clear();
    for (const t of this.labels) t.destroy();
    this.labels = [];
    const open = new Set(
      this.ctl
        .legalCommands()
        .flatMap((c) => (c.type === "Move" ? [c.dir] : []))
        .filter((d) => v.run.phase.kind === "maze" && v.run.status === "active" && d),
    );

    for (let y = 0; y < maze.size; y++) {
      for (let x = 0; x < maze.size; x++) {
        const id = roomId(x, y);
        const c = center(x, y);
        const cell = cellView(maze, id);
        const left = c.x - ROOM / 2;
        const top = c.y - ROOM / 2;
        if (cell.kind === "unknown") {
          g.fillStyle(0xffffff, 0.03);
          g.fillRect(left, top, ROOM, ROOM);
          continue;
        }
        if (cell.kind === "outline") {
          g.lineStyle(2, 0x8a93a6, 0.7);
          g.strokeRect(left, top, ROOM, ROOM);
          this.label(c, "?", 22, "#8a93a6");
          continue;
        }
        const room = maze.rooms[id];
        g.fillStyle(ROOM_COLORS[cell.type], room?.cleared || room?.rested ? 0.55 : 1);
        g.fillRect(left, top, ROOM, ROOM);
        // Doors: a corridor stub to the edge of the cell (the neighbor draws its own half).
        g.fillStyle(0x6b7385, 1);
        for (const d of cell.doors) this.stub(g, c, d);
        if (cell.gate) {
          const p = this.stubEnd(c, cell.gate);
          g.lineStyle(5, 0xb0763a, 1);
          if (cell.gate === "N" || cell.gate === "S") g.lineBetween(p.x - 14, p.y, p.x + 14, p.y);
          else g.lineBetween(p.x, p.y - 14, p.x, p.y + 14);
        }
        let text = ROOM_LABELS[cell.type];
        if (cell.type === "battle" && room?.cleared) text = "Cleared";
        if (cell.type === "event" && room?.cleared) text = "Event\n(done)";
        if (cell.type === "rest" && room?.rested) text = "Rest\n(used)";
        if (text) this.label(c, text, 15);
      }
    }

    // The party's room, and the rooms its open doors lead to.
    const [px, py] = position.split(",").map(Number) as [number, number];
    const here = center(px, py);
    g.lineStyle(5, COLORS.active, 1);
    g.strokeRect(here.x - ROOM / 2 - 5, here.y - ROOM / 2 - 5, ROOM + 10, ROOM + 10);
    for (const d of open) {
      const [nx, ny] = stepFrom(position, d).split(",").map(Number) as [number, number];
      const n = center(nx, ny);
      const picked = v.mazeTarget === d;
      if (picked) {
        g.fillStyle(COLORS.move, 0.35);
        g.fillRect(n.x - ROOM / 2, n.y - ROOM / 2, ROOM, ROOM);
      }
      g.lineStyle(picked ? 5 : 3, picked ? COLORS.picked : COLORS.move, 1);
      g.strokeRect(n.x - ROOM / 2 - 3, n.y - ROOM / 2 - 3, ROOM + 6, ROOM + 6);
    }
  }

  private stubEnd(c: Point, d: Dir): Point {
    const half = CELL / 2;
    const off = { N: [0, -half], S: [0, half], E: [half, 0], W: [-half, 0] }[d];
    return { x: c.x + (off[0] ?? 0), y: c.y + (off[1] ?? 0) };
  }

  private stub(g: Phaser.GameObjects.Graphics, c: Point, d: Dir): void {
    const w = 16;
    const len = (CELL - ROOM) / 2;
    const end = this.stubEnd(c, d);
    const back = this.stubEnd({ x: 0, y: 0 }, OPPOSITE[d]);
    const ux = Math.sign(back.x);
    const uy = Math.sign(back.y);
    // From the room's edge to the cell's edge.
    const x1 = end.x;
    const y1 = end.y;
    const x2 = end.x + ux * len;
    const y2 = end.y + uy * len;
    if (d === "N" || d === "S") g.fillRect(x1 - w / 2, Math.min(y1, y2), w, Math.abs(y2 - y1));
    else g.fillRect(Math.min(x1, x2), y1 - w / 2, Math.abs(x2 - x1), w);
  }
}
