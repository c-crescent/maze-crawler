/** The battle board: hex geometry, maps, line of sight, and pathfinding. */

import { describe, expect, it } from "vitest";
import {
  fromOffset,
  HEX_DIRS,
  type HexId,
  hexDistance,
  hexId,
  neighbors,
  step,
  straightDir,
  toOffset,
} from "../src/core/battle/hex";
import { lineOfSight } from "../src/core/battle/los";
import {
  type BattleMap,
  deployHexes,
  enemySide,
  generateMap,
  isConnected,
  type MapSpec,
  mapCells,
  type Terrain,
} from "../src/core/battle/map";
import { pathTo, reach } from "../src/core/battle/path";
import type { Dir } from "../src/core/maze/grid";
import { streamState } from "../src/core/rng";
import { TUNING } from "../src/core/tuning";

/** A blank map of cols × rows, with some hexes set (offset coordinates). */
function blankMap(cols: number, rows: number, set: [number, number, Terrain][] = []): BattleMap {
  const map: BattleMap = { shape: "chamber", cols, rows, tiles: {} };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) map.tiles[hexId(fromOffset(col, row))] = "floor";
  }
  for (const [col, row, t] of set) map.tiles[hexId(fromOffset(col, row))] = t;
  return map;
}
const id = (q: number, r: number): HexId => `${q},${r}`;

describe("hex geometry", () => {
  it("has six neighbors, each at distance 1", () => {
    const o = { q: 2, r: -1 };
    expect(neighbors(o).map((n) => hexDistance(o, n))).toEqual([1, 1, 1, 1, 1, 1]);
    expect(new Set(neighbors(o).map(hexId)).size).toBe(6);
  });

  it("measures distance in hex steps", () => {
    expect(hexDistance({ q: 0, r: 0 }, { q: 3, r: -1 })).toBe(3);
    expect(hexDistance({ q: 0, r: 0 }, { q: 1, r: 1 })).toBe(2);
    expect(hexDistance({ q: -2, r: 3 }, { q: 2, r: -1 })).toBe(4);
  });

  it("finds straight lines along the six directions only", () => {
    const o = { q: 0, r: 0 };
    for (const dir of HEX_DIRS) expect(straightDir(o, step(o, dir, 3))).toBe(dir);
    expect(straightDir(o, { q: 1, r: 1 })).toBeNull();
    expect(straightDir(o, o)).toBeNull();
  });

  it("converts offset columns and rows to axial and back", () => {
    for (let col = 0; col < 9; col++) {
      for (let row = 0; row < 9; row++)
        expect(toOffset(fromOffset(col, row))).toEqual({ col, row });
    }
    // Odd columns sit half a hex lower: (1, 0) touches (0, 0) and (0, 1).
    const odd = fromOffset(1, 0);
    expect(hexDistance(odd, fromOffset(0, 0))).toBe(1);
    expect(hexDistance(odd, fromOffset(0, 1))).toBe(1);
  });
});

describe("line of sight", () => {
  it("is blocked by a pillar in the way, not by rubble", () => {
    const pillar = blankMap(5, 5, [[2, 2, "pillar"]]);
    const rubble = blankMap(5, 5, [[2, 2, "rubble"]]);
    const a = hexId(fromOffset(0, 2));
    const b = hexId(fromOffset(4, 2));
    expect(lineOfSight(pillar, a, b)).toBe(false);
    expect(lineOfSight(rubble, a, b)).toBe(true);
  });

  it("ignores the end hexes and adjacent targets", () => {
    const map = blankMap(5, 5, [[0, 0, "pillar"]]);
    expect(lineOfSight(map, hexId(fromOffset(0, 0)), hexId(fromOffset(0, 3)))).toBe(true);
    expect(lineOfSight(map, hexId(fromOffset(0, 0)), hexId(fromOffset(1, 0)))).toBe(true);
  });

  it("along an edge between two hexes, is blocked only if both block", () => {
    // (0,0) → (1,1) runs exactly between (1,0) and (0,1).
    const map: BattleMap = { shape: "chamber", cols: 0, rows: 0, tiles: {} };
    for (const h of ["0,0", "1,1", "1,0", "0,1"] as HexId[]) map.tiles[h] = "floor";
    expect(lineOfSight(map, id(0, 0), id(1, 1))).toBe(true);
    map.tiles[id(1, 0)] = "pillar";
    expect(lineOfSight(map, id(0, 0), id(1, 1))).toBe(true);
    expect(lineOfSight(map, id(1, 1), id(0, 0))).toBe(true);
    map.tiles[id(0, 1)] = "pillar";
    expect(lineOfSight(map, id(0, 0), id(1, 1))).toBe(false);
    expect(lineOfSight(map, id(1, 1), id(0, 0))).toBe(false);
  });

  it("is blocked by walls (hexes off the map)", () => {
    const map: BattleMap = { shape: "chamber", cols: 0, rows: 0, tiles: {} };
    for (const h of ["0,0", "2,0"] as HexId[]) map.tiles[h] = "floor";
    expect(lineOfSight(map, id(0, 0), id(2, 0))).toBe(false);
  });

  it("is symmetric on generated maps", () => {
    const rng = streamState("LOSSEED", "battle:0,0");
    for (let i = 0; i < 20; i++) {
      const map = generateMap(rng, { shape: "hall", doors: ["N", "S"], enteredFrom: "N" });
      const hexes = Object.keys(map.tiles) as HexId[];
      for (const a of hexes)
        for (const b of hexes) expect(lineOfSight(map, a, b)).toBe(lineOfSight(map, b, a));
    }
  });
});

describe("pathfinding", () => {
  it("costs 1 per hex and 2 to enter rubble", () => {
    const map = blankMap(5, 1, [[2, 0, "rubble"]]);
    const nodes = reach(map, hexId(fromOffset(0, 0)), () => true);
    expect(nodes.get(hexId(fromOffset(1, 0)))?.cost).toBe(1);
    expect(nodes.get(hexId(fromOffset(4, 0)))?.cost).toBe(5);
  });

  it("goes around rubble when that is as cheap, and around pillars always", () => {
    const map = blankMap(3, 3, [[1, 0, "pillar"]]);
    const from = hexId(fromOffset(0, 0));
    const to = hexId(fromOffset(2, 0));
    const nodes = reach(map, from, () => true);
    const path = pathTo(nodes, to);
    expect(path).not.toContain(hexId(fromOffset(1, 0)));
    expect(path.at(-1)).toBe(to);
    expect(nodes.get(to)?.cost).toBe(path.length);
  });

  it("respects max cost and blocked hexes", () => {
    const map = blankMap(6, 1);
    const from = hexId(fromOffset(0, 0));
    expect([...reach(map, from, () => true, 2).keys()]).toHaveLength(3);
    const wall = hexId(fromOffset(2, 0));
    expect(reach(map, from, (h) => h !== wall).has(hexId(fromOffset(3, 0)))).toBe(false);
  });
});

const SPECS: MapSpec[] = [
  { shape: "chamber", doors: ["N"], enteredFrom: "N" },
  { shape: "corridor", doors: ["N", "S"], enteredFrom: "S" },
  { shape: "corridor", doors: ["E", "W"], enteredFrom: "W" },
  { shape: "hall", doors: ["N", "E", "S", "W"], enteredFrom: "E" },
  ...(
    [
      ["N", "E"],
      ["E", "S"],
      ["S", "W"],
      ["W", "N"],
    ] as Dir[][]
  ).map((doors): MapSpec => ({ shape: "bend", doors, enteredFrom: doors[0] as Dir })),
];

describe("battle maps", () => {
  it("have the TECH.md sizes (bend: 8×8 less one 4×4 corner = 48 hexes)", () => {
    const n = (spec: MapSpec) => mapCells(spec).cells.length;
    expect(n({ shape: "chamber", doors: ["N"], enteredFrom: "N" })).toBe(49);
    expect(n({ shape: "corridor", doors: ["N", "S"], enteredFrom: "N" })).toBe(40);
    expect(mapCells({ shape: "corridor", doors: ["E", "W"], enteredFrom: "E" }).cols).toBe(10);
    expect(n({ shape: "hall", doors: ["N", "E", "S", "W"], enteredFrom: "N" })).toBe(81);
    expect(n({ shape: "bend", doors: ["N", "E"], enteredFrom: "N" })).toBe(48);
  });

  it("put the bend's two arms at its doors", () => {
    for (const spec of SPECS.filter((s) => s.shape === "bend")) {
      const map = generateMap(streamState("BEND", "battle:1,1"), spec);
      // Each door side has a full 4-hex edge, and the two sides are where the units deploy.
      expect(enemySide(spec)).toBe(spec.doors[1]);
      for (const side of spec.doors) expect(deployHexes(map, side, 4)).toHaveLength(4);
    }
  });

  it.each(SPECS)(
    "$shape entered from $enteredFrom: connected, ~10% obstacles, clear deploy rows",
    (spec) => {
      const rng = streamState("MAPSEED", "battle:2,2");
      for (let i = 0; i < 200; i++) {
        const map = generateMap(rng, spec);
        expect(isConnected(map)).toBe(true);
        const tiles = Object.values(map.tiles);
        const obstacles = tiles.filter((t) => t !== "floor").length;
        expect(obstacles).toBe(Math.floor((tiles.length * TUNING.maps.obstaclePercent) / 100));
        for (const side of [spec.enteredFrom, enemySide(spec)]) {
          for (const h of deployHexes(map, side, 4)) expect(map.tiles[h]).toBe("floor");
        }
      }
    },
  );

  it("deploy the party and enemies on opposite sides, middle first", () => {
    const map = blankMap(7, 7);
    const north = deployHexes(map, "N", 3).map((h) =>
      toOffset({ q: Number(h.split(",")[0]), r: Number(h.split(",")[1]) }),
    );
    expect(north.map((o) => o.row)).toEqual([0, 0, 0]);
    expect(north[0]?.col).toBe(3);
    expect(enemySide({ shape: "chamber", doors: ["N"], enteredFrom: "N" })).toBe("S");
  });
});
