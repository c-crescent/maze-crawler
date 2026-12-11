/** The battle screen's pure parts: board geometry and camera math, the action list, and the tap flow. */

import { describe, expect, it } from "vitest";
import { legalCommands } from "../src/core/battle/actions";
import { computeIntent } from "../src/core/battle/ai";
import { fromOffset, type HexId, hexId, parseHex } from "../src/core/battle/hex";
import type { BattleMap } from "../src/core/battle/map";
import { buildOrder } from "../src/core/battle/turns";
import type { BattleState, Unit } from "../src/core/battle/types";
import { characterUnit, enemyUnit } from "../src/core/battle/units";
import { streamState } from "../src/core/rng";
import { TUNING } from "../src/core/tuning";
import {
  boardBounds,
  clampCenter,
  clampZoom,
  fitZoom,
  HEX_SIZE,
  hexCorners,
  hexToPixel,
  MAX_ZOOM,
  pinch,
  pixelToHex,
  screenToWorld,
} from "../src/render/layout";
import { previewCommand } from "../src/ui/battle/describe";
import { battleOptions } from "../src/ui/battle/options";
import {
  NO_SELECTION,
  type Selection,
  tapHex,
  tapOption,
  viewSelection,
} from "../src/ui/battle/selection";

const at = (col: number, row: number): HexId => hexId(fromOffset(col, row));

function arena(units: [Unit, number, number][], active: Unit): BattleState {
  const map: BattleMap = { shape: "chamber", cols: 7, rows: 7, tiles: {} };
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 7; col++) map.tiles[at(col, row)] = "floor";
  for (const [u, col, row] of units) u.pos = at(col, row);
  const state: BattleState = {
    room: "0,0",
    band: 1,
    level: 1,
    map,
    partySide: "S",
    enemySide: "N",
    units: units.map(([u]) => u),
    phase: "fight",
    round: 1,
    order: [],
    slot: 0,
    active: active.id,
    summonsActed: [],
    intents: {},
    snare: null,
    rng: streamState("screen-test", "battle:0,0"),
    nextId: 1,
    history: [],
  };
  state.order = buildOrder(state);
  state.slot = state.order.findIndex((s) => s.kind === "unit" && s.unit === active.id);
  active.ap = TUNING.ap.perTurn;
  for (const u of state.units)
    if (u.side === "enemy") state.intents[u.id] = computeIntent(state, u);
  return state;
}

/** Ironclad next to a Brute, the other two out of reach. */
function ironcladTurn(): { state: BattleState; brute: HexId } {
  const iron = characterUnit("ironclad", 1);
  const state = arena(
    [
      [iron, 3, 5],
      [characterUnit("feral", 1), 0, 6],
      [characterUnit("marrow", 1), 6, 6],
      [enemyUnit("brute", 1, "machina", "e1"), 3, 4],
    ],
    iron,
  );
  return { state, brute: at(3, 4) };
}

/** Taps through the flow, failing on a confirm before the end. */
function select(state: BattleState, sel: Selection, hexes: HexId[]): Selection {
  let s = sel;
  for (const h of hexes) {
    const r = tapHex(state, s, h);
    if (r.kind !== "select") throw new Error(`tap on ${h} committed early`);
    s = r.selection;
  }
  return s;
}

describe("board geometry", () => {
  it("hex to pixel and back is the identity", () => {
    for (let q = -6; q <= 6; q++) {
      for (let r = -6; r <= 6; r++) {
        const p = hexToPixel({ q, r });
        expect(pixelToHex(p)).toEqual({ q, r });
        // Anywhere well inside the hex rounds to it too.
        expect(pixelToHex({ x: p.x + HEX_SIZE * 0.4, y: p.y - HEX_SIZE * 0.4 })).toEqual({ q, r });
      }
    }
  });

  it("neighbors sit one hex-width apart and corners are a radius out", () => {
    const a = hexToPixel({ q: 0, r: 0 });
    const b = hexToPixel({ q: 0, r: 1 });
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(HEX_SIZE * Math.sqrt(3));
    const corners = hexCorners(a);
    expect(corners).toHaveLength(6);
    for (const c of corners) expect(Math.hypot(c.x - a.x, c.y - a.y)).toBeCloseTo(HEX_SIZE);
  });

  it("the bounds cover every hex", () => {
    const ids = [at(0, 0), at(6, 6), at(3, 2)];
    const b = boardBounds(ids);
    for (const id of ids) {
      const p = hexToPixel(parseHex(id));
      expect(p.x - HEX_SIZE).toBeGreaterThanOrEqual(b.x - 1e-9);
      expect(p.x + HEX_SIZE).toBeLessThanOrEqual(b.x + b.w + 1e-9);
    }
    expect(boardBounds([])).toEqual({ x: 0, y: 0, w: 0, h: 0 });
  });
});

describe("camera", () => {
  const board = { x: 0, y: 0, w: 100, h: 50 };

  it("fits the tighter axis with a margin", () => {
    expect(fitZoom(board, { w: 200, h: 200 })).toBeCloseTo(2 * 0.94);
    expect(fitZoom(board, { w: 400, h: 50 })).toBeCloseTo(0.94);
    expect(fitZoom(board, { w: 0, h: 50 })).toBe(1);
  });

  it("zoom stays between fitted and the cap", () => {
    expect(clampZoom(0.5, 1)).toBe(1);
    expect(clampZoom(5, 1)).toBe(MAX_ZOOM);
    expect(clampZoom(1.5, 1)).toBe(1.5);
  });

  it("a board that fits stays centered; a zoomed one stops at its edges", () => {
    expect(clampCenter({ x: 999, y: -999 }, 1, board, { w: 200, h: 200 })).toEqual({
      x: 50,
      y: 25,
    });
    // At zoom 4 the view shows 50 × 50 world units: x can range over 25..75, y is centered.
    const z = clampCenter({ x: 999, y: 0 }, 4, board, { w: 200, h: 200 });
    expect(z.x).toBe(75);
    expect(clampCenter({ x: -999, y: 0 }, 4, board, { w: 200, h: 200 }).x).toBe(25);
  });

  it("pinching keeps the world point under the fingers", () => {
    const viewCenter = { x: 100, y: 100 };
    const start = { zoom: 1, center: { x: 50, y: 25 }, mid: { x: 140, y: 80 }, distance: 50 };
    const before = screenToWorld(start.mid, start.center, start.zoom, viewCenter);
    const now = { mid: { x: 150, y: 90 }, distance: 75 };
    const r = pinch(start, now, viewCenter, 1);
    expect(r.zoom).toBeCloseTo(1.5);
    const after = screenToWorld(now.mid, r.center, r.zoom, viewCenter);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    // Spreading far past the cap stops at it.
    expect(pinch(start, { mid: start.mid, distance: 500 }, viewCenter, 1).zoom).toBe(MAX_ZOOM);
  });
});

describe("action list", () => {
  it("lists the kit with reasons for what can't be used", () => {
    const { state } = ironcladTurn();
    const iron = state.units.find((u) => u.id === "ironclad") as Unit;
    iron.ap = 0;
    const opts = battleOptions(state);
    const ids = opts.map((o) => o.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "move",
        "attack",
        "ability:piston",
        "ability:haul",
        "guard",
        "endTurn",
      ]),
    );
    const attack = opts.find((o) => o.id === "attack");
    expect(attack?.label).toBe("Heavy Blow");
    expect(attack?.disabled).toBe("Not enough AP");
    expect(attack?.commands).toEqual([]);
  });

  it("covers every legal command exactly as the rules list them", () => {
    const { state } = ironcladTurn();
    const covered = battleOptions(state).flatMap((o) => o.commands);
    expect(covered).toHaveLength(legalCommands(state).length);
  });
});

describe("tap flow", () => {
  it("Move is the default: tap previews, the same tap again confirms", () => {
    const { state } = ironcladTurn();
    const v = viewSelection(state, NO_SELECTION);
    expect(v.current?.id).toBe("move");
    expect(v.command).toBeNull();
    const target = v.targets[0] as HexId;
    const sel = select(state, NO_SELECTION, [target]);
    expect(viewSelection(state, sel).command).toEqual(
      expect.objectContaining({ type: "Move", to: target }),
    );
    expect(tapHex(state, sel, target)).toEqual({
      kind: "confirm",
      command: viewSelection(state, sel).command,
    });
  });

  it("a stray tap commits nothing and keeps the action", () => {
    const { state, brute } = ironcladTurn();
    const sel = select(state, { option: "attack", taps: [], choice: 0 }, [brute]);
    const stray = tapHex(state, sel, at(0, 0));
    expect(stray).toEqual({ kind: "select", selection: { option: "attack", taps: [], choice: 0 } });
  });

  it("tapping another target restarts the pick from it", () => {
    const { state } = ironcladTurn();
    const [a, b] = viewSelection(state, NO_SELECTION).targets as [HexId, HexId];
    const sel = select(state, NO_SELECTION, [a, b]);
    expect(sel.taps).toEqual([b]);
  });

  it("attack: pick it, tap the enemy for a forecast, confirm", () => {
    const { state, brute } = ironcladTurn();
    const picked = tapOption(state, NO_SELECTION, "attack");
    if (picked.kind !== "select") throw new Error("picking committed");
    expect(viewSelection(state, picked.selection).targets).toEqual([brute]);
    const sel = select(state, picked.selection, [brute]);
    const cmd = viewSelection(state, sel).command;
    expect(cmd).toEqual({ type: "Attack", target: "e1" });
    const lines = previewCommand(state, cmd as NonNullable<typeof cmd>).lines.join(" ");
    expect(lines).toMatch(/%/);
    expect(tapHex(state, sel, brute)).toEqual({ kind: "confirm", command: cmd });
  });

  it("re-tapping a targeted option drops it; re-tapping a no-target one confirms", () => {
    const { state } = ironcladTurn();
    const picked = tapOption(state, NO_SELECTION, "attack");
    if (picked.kind !== "select") throw new Error("picking committed");
    expect(tapOption(state, picked.selection, "attack")).toEqual({
      kind: "select",
      selection: NO_SELECTION,
    });

    const guard = tapOption(state, NO_SELECTION, "guard");
    if (guard.kind !== "select") throw new Error("picking committed");
    expect(viewSelection(state, guard.selection).command).toEqual({ type: "Guard" });
    expect(tapOption(state, guard.selection, "guard")).toEqual({
      kind: "confirm",
      command: { type: "Guard" },
    });
  });

  it("a disabled option can't be picked into effect", () => {
    const { state } = ironcladTurn();
    (state.units.find((u) => u.id === "ironclad") as Unit).ap = 0;
    const v = viewSelection(state, { option: "attack", taps: [], choice: 0 });
    expect(v.current).toBeNull();
    expect(v.command).toBeNull();
  });

  it("Pounce takes two taps: the landing hex, then the enemy", () => {
    const feral = characterUnit("feral", TUNING.subclassLevel);
    feral.form = "wolf";
    const state = arena(
      [
        [feral, 3, 6],
        [characterUnit("ironclad", 1), 0, 6],
        [characterUnit("marrow", 1), 6, 6],
        [enemyUnit("skirmisher", 1, "primal", "e1"), 3, 3],
      ],
      feral,
    );
    const pounce = legalCommands(state).find((c) => c.type === "Ability" && c.ability === "pounce");
    if (pounce?.type !== "Ability" || !pounce.to) throw new Error("no Pounce in reach");
    const start: Selection = { option: "ability:pounce", taps: [], choice: 0 };
    expect(viewSelection(state, start).targets).toContain(pounce.to);
    const landed = select(state, start, [pounce.to]);
    expect(viewSelection(state, landed).command).toBeNull();
    expect(viewSelection(state, landed).targets).toContain(pounce.target);
    const aimed = select(state, landed, [pounce.target]);
    expect(viewSelection(state, aimed).command).toEqual(pounce);
  });
});
