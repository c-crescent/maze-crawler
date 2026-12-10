/**
 * Battle maps (TECH.md "Battle grid and maps"): the room's shape sets the
 * map's columns × rows on the flat-top hex layout; about 10% of hexes are
 * pillars or rubble. Party and enemies deploy on opposite sides.
 */

import { type Dir, OPPOSITE, type RoomShape } from "../maze/grid";
import { type RngState, shuffle } from "../rng";
import { TUNING } from "../tuning";
import { fromOffset, type HexId, hexId, neighbors, parseHex, toOffset } from "./hex";

/** Floor; rubble (light cover, costs 2 Move); pillar (blocks movement and sight). */
export type Terrain = "floor" | "rubble" | "pillar";

export interface BattleMap {
  shape: RoomShape;
  cols: number;
  rows: number;
  /** Every hex on the map. A hex not listed is outside it (a wall). */
  tiles: Record<HexId, Terrain>;
}

export interface MapSpec {
  shape: RoomShape;
  /** The room's doors (a bend's two doors set its corner). */
  doors: readonly Dir[];
  /** The side the party came in by: it deploys there. */
  enteredFrom: Dir;
}

export function terrainAt(map: BattleMap, id: HexId): Terrain | undefined {
  return map.tiles[id];
}

/** Off the map or a pillar: blocks movement and line of sight. */
export function isWall(map: BattleMap, id: HexId): boolean {
  const t = map.tiles[id];
  return t === undefined || t === "pillar";
}

/** Move cost of entering a hex: rubble is difficult terrain. */
export function enterCost(map: BattleMap, id: HexId): number {
  return map.tiles[id] === "rubble" ? 2 : 1;
}

/** The side enemies deploy on: the other door of a bend, otherwise across from the party. */
export function enemySide(spec: MapSpec): Dir {
  if (spec.shape === "bend") {
    const other = spec.doors.find((d) => d !== spec.enteredFrom);
    if (other) return other;
  }
  return OPPOSITE[spec.enteredFrom];
}

/** The map's size and cells (offset col, row), before obstacles. */
export function mapCells(spec: MapSpec): { cols: number; rows: number; cells: [number, number][] } {
  const m = TUNING.maps;
  let cols: number;
  let rows: number;
  let keep = (_col: number, _row: number) => true;
  switch (spec.shape) {
    case "chamber":
      ({ cols, rows } = m.chamber);
      break;
    case "hall":
      ({ cols, rows } = m.hall);
      break;
    case "corridor": {
      const vertical = spec.enteredFrom === "N" || spec.enteredFrom === "S";
      cols = vertical ? m.corridor.width : m.corridor.length;
      rows = vertical ? m.corridor.length : m.corridor.width;
      break;
    }
    case "bend": {
      cols = rows = m.bend.size;
      const cut = m.bend.size - m.bend.arm;
      const vertical = spec.doors.find((d) => d === "N" || d === "S") ?? "N";
      const horizontal = spec.doors.find((d) => d === "E" || d === "W") ?? "E";
      // Cut the corner block between the two doors, leaving an L along the other two sides.
      const inRows = (row: number) => (vertical === "N" ? row < cut : row >= m.bend.arm);
      const inCols = (col: number) => (horizontal === "W" ? col < cut : col >= m.bend.arm);
      keep = (col, row) => !(inRows(row) && inCols(col));
      break;
    }
  }
  const cells: [number, number][] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) if (keep(col, row)) cells.push([col, row]);
  }
  return { cols, rows, cells };
}

/** How far a hex is from a side of the map, and where it sits along that side. */
function sidePlace(map: BattleMap, id: HexId, side: Dir): { depth: number; lateral: number } {
  const { col, row } = toOffset(parseHex(id));
  switch (side) {
    case "N":
      return { depth: row, lateral: col };
    case "S":
      return { depth: map.rows - 1 - row, lateral: col };
    case "W":
      return { depth: col, lateral: row };
    case "E":
      return { depth: map.cols - 1 - col, lateral: row };
  }
}

/**
 * Deployment hexes on one side, best first: nearest the edge, then nearest the
 * middle of that edge. Never a pillar.
 */
export function deployHexes(map: BattleMap, side: Dir, count: number): HexId[] {
  const ids = (Object.keys(map.tiles) as HexId[]).filter((id) => map.tiles[id] !== "pillar");
  const placed = ids.map((id) => ({ id, ...sidePlace(map, id, side) }));
  const minDepth = Math.min(...placed.map((p) => p.depth));
  const edge = placed.filter((p) => p.depth === minDepth).map((p) => p.lateral);
  const mid2 = Math.min(...edge) + Math.max(...edge); // twice the middle, to stay whole
  placed.sort(
    (a, b) =>
      a.depth - b.depth ||
      Math.abs(2 * a.lateral - mid2) - Math.abs(2 * b.lateral - mid2) ||
      a.lateral - b.lateral,
  );
  return placed.slice(0, count).map((p) => p.id);
}

/** True if every non-pillar hex can reach every other one. */
export function isConnected(map: BattleMap): boolean {
  const open = (Object.keys(map.tiles) as HexId[]).filter((id) => map.tiles[id] !== "pillar");
  const first = open[0];
  if (!first) return true;
  const seen = new Set<HexId>([first]);
  const queue = [first];
  for (let i = 0; i < queue.length; i++) {
    for (const n of neighbors(parseHex(queue[i] as HexId))) {
      const id = hexId(n);
      if (!seen.has(id) && map.tiles[id] !== undefined && map.tiles[id] !== "pillar") {
        seen.add(id);
        queue.push(id);
      }
    }
  }
  return seen.size === open.length;
}

/**
 * Builds the map for a battle. Obstacles never go in the rows nearest either
 * deployment side, and pillars never cut the map in two. Draws from `rng`.
 */
export function generateMap(rng: RngState, spec: MapSpec): BattleMap {
  const m = TUNING.maps;
  const { cols, rows, cells } = mapCells(spec);
  const blank: BattleMap = { shape: spec.shape, cols, rows, tiles: {} };
  for (const [col, row] of cells) blank.tiles[hexId(fromOffset(col, row))] = "floor";

  const sides = [spec.enteredFrom, enemySide(spec)];
  const ids = Object.keys(blank.tiles) as HexId[];
  const open = ids.filter((id) =>
    sides.every((d) => sidePlace(blank, id, d).depth >= m.deployDepth),
  );
  const count = Math.floor((ids.length * m.obstaclePercent) / 100);
  const pillars = Math.floor((count * m.pillarPercent) / 100);

  for (let attempt = 0; attempt < m.generationAttempts; attempt++) {
    const map: BattleMap = { ...blank, tiles: { ...blank.tiles } };
    const picks = shuffle(rng, open).slice(0, count);
    picks.forEach((id, i) => {
      map.tiles[id] = i < pillars ? "pillar" : "rubble";
    });
    if (isConnected(map)) return map;
  }
  throw new Error(`generateMap: no connected ${spec.shape} map in ${m.generationAttempts} tries`);
}
