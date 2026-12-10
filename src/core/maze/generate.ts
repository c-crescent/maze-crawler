/**
 * Maze generation (GDD §6, TECH.md "M1 clarifications"; designer's calls of
 * 2026-12-10):
 * 1. A random spanning tree grown from the entrance at the grid's center. The
 *    entrance gets at most 2 doors.
 * 2. Extra loop doors (15% of the room count), never on the entrance.
 * 3. The rusted gate shuts the remaining possible door that saves the most
 *    steps; the event room is its end nearer the entrance.
 * 4. Distances and bands from the entrance (the gate counts as shut).
 * 5. The exit is a random band-2 room.
 * 6. Every room next to the entrance is non-battle (Empty first, then Rest);
 *    the other Rest and Empty rooms go anywhere; the rest are battles.
 * A layout that can't meet these is thrown away and the next one is tried,
 * from the same stream, so the result is still fixed by the seed.
 */

import { pick, type RngState, rollInt, shuffle } from "../rng";
import { TUNING } from "../tuning";
import { DIRS, type Dir, inGrid, OPPOSITE, type RoomId, roomId, stepFrom } from "./grid";
import type { MazeState, Room, RoomType } from "./types";

interface Draft {
  ids: RoomId[];
  doors: Map<RoomId, Set<Dir>>;
}

function connect(d: Draft, from: RoomId, dir: Dir): void {
  d.doors.get(from)?.add(dir);
  d.doors.get(stepFrom(from, dir))?.add(OPPOSITE[dir]);
}

/** Shortest steps from `start` to every room, through open doors. */
export function distancesFrom(
  doors: ReadonlyMap<RoomId, ReadonlySet<Dir>>,
  start: RoomId,
): Map<RoomId, number> {
  const dist = new Map<RoomId, number>([[start, 0]]);
  const queue: RoomId[] = [start];
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i] as RoomId;
    for (const dir of DIRS) {
      if (!doors.get(here)?.has(dir)) continue;
      const next = stepFrom(here, dir);
      if (!dist.has(next)) {
        dist.set(next, (dist.get(here) ?? 0) + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}

function attempt(rng: RngState): MazeState | null {
  const T = TUNING.maze;
  const center = Math.floor(T.gridSize / 2);
  const entrance = roomId(center, center);
  const d: Draft = { ids: [entrance], doors: new Map([[entrance, new Set<Dir>()]]) };

  // 1. Spanning tree.
  while (d.ids.length < T.roomCount) {
    const options: [RoomId, Dir][] = [];
    for (const id of d.ids) {
      if (id === entrance && (d.doors.get(id)?.size ?? 0) >= T.entranceMaxDoors) continue;
      for (const dir of DIRS) {
        const next = stepFrom(id, dir);
        if (inGrid(next, T.gridSize) && !d.doors.has(next)) options.push([id, dir]);
      }
    }
    if (options.length === 0) return null;
    const [from, dir] = pick(rng, options);
    const next = stepFrom(from, dir);
    d.ids.push(next);
    d.doors.set(next, new Set());
    connect(d, from, dir);
  }

  // Possible extra doors: neighboring rooms with no door between them, not the entrance.
  const possible: [RoomId, Dir][] = [];
  for (const id of d.ids) {
    if (id === entrance) continue;
    for (const dir of ["E", "S"] as const) {
      const next = stepFrom(id, dir);
      if (next !== entrance && d.doors.has(next) && !d.doors.get(id)?.has(dir))
        possible.push([id, dir]);
    }
  }

  // 2. Loops.
  const shuffled = shuffle(rng, possible);
  const extra = Math.floor((T.roomCount * T.extraDoorPercent) / 100);
  for (const [id, dir] of shuffled.slice(0, extra)) connect(d, id, dir);
  const left = shuffled.slice(extra);
  if (left.length === 0) return null;

  // 3. The gate: the biggest shortcut left.
  let best = -1;
  let bestDoors: [RoomId, Dir][] = [];
  for (const [id, dir] of left) {
    const saved = distancesFrom(d.doors, id).get(stepFrom(id, dir)) ?? 0;
    if (saved > best) {
      best = saved;
      bestDoors = [[id, dir]];
    } else if (saved === best) {
      bestDoors.push([id, dir]);
    }
  }
  const [gateA, gateDirA] = pick(rng, bestDoors);
  const gateB = stepFrom(gateA, gateDirA);

  // 4. Distances and bands.
  const dist = distancesFrom(d.doors, entrance);
  const distOf = (id: RoomId) => dist.get(id) ?? 0;
  const [eventRoom, gateDir] =
    distOf(gateA) <= distOf(gateB) ? [gateA, gateDirA] : [gateB, OPPOSITE[gateDirA]];

  // 5. The exit.
  const band2 = d.ids.filter((id) => distOf(id) > T.band1MaxDistance && id !== eventRoom);
  if (band2.length === 0) return null;
  const exit = pick(rng, band2);

  // 6. Room types.
  const types = new Map<RoomId, RoomType>([
    [entrance, "entrance"],
    [exit, "exit"],
    [eventRoom, "event"],
  ]);
  const pool: RoomType[] = [
    ...Array<RoomType>(rollInt(rng, T.emptyRoomsMin, T.emptyRoomsMax)).fill("empty"),
    ...Array<RoomType>(T.restRooms).fill("rest"),
  ];
  for (const dir of DIRS) {
    if (!d.doors.get(entrance)?.has(dir)) continue;
    const next = stepFrom(entrance, dir);
    if (types.has(next)) continue;
    const type = pool.shift();
    if (!type) return null;
    types.set(next, type);
  }
  const open = shuffle(
    rng,
    d.ids.filter((id) => !types.has(id)),
  );
  if (open.length < pool.length) return null;
  for (const id of open) types.set(id, pool.shift() ?? "battle");

  const rooms: Record<RoomId, Room> = {};
  for (const id of [...d.ids].sort(compareIds)) {
    const [x, y] = id.split(",").map(Number) as [number, number];
    rooms[id] = {
      x,
      y,
      type: types.get(id) ?? "battle",
      distance: distOf(id),
      band: distOf(id) > T.band1MaxDistance ? 2 : 1,
      doors: DIRS.filter((dir) => d.doors.get(id)?.has(dir)),
      visited: id === entrance,
      cleared: false,
      rested: false,
    };
  }
  return {
    size: T.gridSize,
    rooms,
    entrance,
    exit,
    gate: { room: eventRoom, dir: gateDir, open: false },
  };
}

/** Row by row, so saves list rooms in a fixed order. */
function compareIds(a: RoomId, b: RoomId): number {
  const [ax, ay] = a.split(",").map(Number) as [number, number];
  const [bx, by] = b.split(",").map(Number) as [number, number];
  return ay - by || ax - bx;
}

/** Builds the maze from the maze stream. Mutates `rng`. */
export function generateMaze(rng: RngState): MazeState {
  for (let i = 0; i < TUNING.maze.generationAttempts; i++) {
    const maze = attempt(rng);
    if (maze) return maze;
  }
  throw new Error("generateMaze: no valid layout");
}
