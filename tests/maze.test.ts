/**
 * The maze test (TECH.md "More tests"): over 1,000 seeds, every layout keeps
 * the M1 generation rules.
 */

import { describe, expect, it } from "vitest";
import { distancesFrom, generateMaze } from "../src/core/maze/generate";
import {
  DIRS,
  type Dir,
  inGrid,
  OPPOSITE,
  type RoomId,
  roomShape,
  stepFrom,
} from "../src/core/maze/grid";
import type { MazeState } from "../src/core/maze/types";
import { nextU32, streamState } from "../src/core/rng";
import { seedFromBytes } from "../src/core/seed";
import { TUNING } from "../src/core/tuning";

const T = TUNING.maze;

function seeds(count: number): string[] {
  const s = streamState("TESTSEED", "events");
  return Array.from({ length: count }, () =>
    seedFromBytes(Array.from({ length: 8 }, () => nextU32(s) & 0xff)),
  );
}

const mazeFor = (seed: string) => generateMaze(streamState(seed, "maze"));

function doorMap(maze: MazeState, withGate: boolean) {
  const map = new Map<RoomId, Set<Dir>>();
  for (const [id, room] of Object.entries(maze.rooms) as [RoomId, MazeState["rooms"][RoomId]][]) {
    map.set(id, new Set(room.doors));
  }
  if (withGate) {
    map.get(maze.gate.room)?.add(maze.gate.dir);
    map.get(stepFrom(maze.gate.room, maze.gate.dir))?.add(OPPOSITE[maze.gate.dir]);
  }
  return map;
}

const SEEDS = seeds(1000);
const MAZES = SEEDS.map(mazeFor);
const each = (check: (maze: MazeState, seed: string) => void) =>
  MAZES.forEach((maze, i) => {
    check(maze, SEEDS[i] as string);
  });

describe("maze generation over 1,000 seeds", () => {
  it("is fixed by the seed", () => {
    for (const seed of SEEDS.slice(0, 50)) expect(mazeFor(seed)).toEqual(mazeFor(seed));
    expect(MAZES[0]).not.toEqual(MAZES[1]);
  });

  it("has 17 rooms inside the 5×5 grid, the entrance at the center", () => {
    each((maze) => {
      const ids = Object.keys(maze.rooms) as RoomId[];
      expect(ids).toHaveLength(T.roomCount);
      for (const id of ids) expect(inGrid(id, T.gridSize)).toBe(true);
      expect(maze.entrance).toBe("2,2");
      expect(maze.rooms[maze.entrance]?.type).toBe("entrance");
    });
  });

  it("has two-way doors that only join neighboring rooms", () => {
    each((maze) => {
      for (const [id, room] of Object.entries(maze.rooms) as [
        RoomId,
        MazeState["rooms"][RoomId],
      ][]) {
        for (const dir of room.doors) {
          const other = maze.rooms[stepFrom(id, dir)];
          expect(other, `${id} ${dir}`).toBeDefined();
          expect(other?.doors).toContain(OPPOSITE[dir]);
        }
        expect(room.doors).toEqual(DIRS.filter((d) => room.doors.includes(d)));
      }
    });
  });

  it("reaches every room without the gate, with recorded distances and bands", () => {
    each((maze) => {
      const dist = distancesFrom(doorMap(maze, false), maze.entrance);
      expect(dist.size).toBe(T.roomCount);
      for (const [id, room] of Object.entries(maze.rooms) as [
        RoomId,
        MazeState["rooms"][RoomId],
      ][]) {
        expect(room.distance).toBe(dist.get(id));
        expect(room.band).toBe(room.distance > T.band1MaxDistance ? 2 : 1);
      }
    });
  });

  it("has loops: 2 extra doors beyond a tree", () => {
    each((maze) => {
      const doors = Object.values(maze.rooms).reduce((n, r) => n + r.doors.length, 0) / 2;
      expect(doors).toBe(T.roomCount - 1 + Math.floor((T.roomCount * T.extraDoorPercent) / 100));
    });
  });

  it("gives the entrance 1–2 doors and makes every room next to it non-battle", () => {
    each((maze) => {
      const entrance = maze.rooms[maze.entrance];
      expect(entrance?.doors.length).toBeGreaterThanOrEqual(1);
      expect(entrance?.doors.length).toBeLessThanOrEqual(T.entranceMaxDoors);
      for (const dir of entrance?.doors ?? []) {
        expect(maze.rooms[stepFrom(maze.entrance, dir)]?.type).not.toBe("battle");
      }
    });
  });

  it("puts the exit in band 2", () => {
    each((maze) => {
      expect(maze.rooms[maze.exit]?.type).toBe("exit");
      expect(maze.rooms[maze.exit]?.band).toBe(2);
    });
  });

  it("holds the room mix: 1 event, 2 rest, 1–2 empty, the rest battles", () => {
    const empties = new Set<number>();
    each((maze) => {
      const count = (type: string) =>
        Object.values(maze.rooms).filter((r) => r.type === type).length;
      expect(count("entrance")).toBe(1);
      expect(count("exit")).toBe(1);
      expect(count("event")).toBe(1);
      expect(count("rest")).toBe(T.restRooms);
      expect(count("empty")).toBeGreaterThanOrEqual(T.emptyRoomsMin);
      expect(count("empty")).toBeLessThanOrEqual(T.emptyRoomsMax);
      expect(count("battle")).toBe(T.roomCount - 3 - T.restRooms - count("empty"));
      empties.add(count("empty"));
    });
    expect(empties).toEqual(new Set([1, 2]));
  });

  it("puts the rusted gate on the event room, as a shut door to a neighbor, saving the most steps", () => {
    each((maze) => {
      const { gate } = maze;
      const other = stepFrom(gate.room, gate.dir);
      expect(gate.open).toBe(false);
      expect(maze.rooms[gate.room]?.type).toBe("event");
      expect(maze.rooms[other]).toBeDefined();
      expect(maze.rooms[gate.room]?.doors).not.toContain(gate.dir);
      expect(other).not.toBe(maze.entrance);
      expect(maze.rooms[gate.room]?.distance).toBeLessThanOrEqual(maze.rooms[other]?.distance ?? 0);

      const open = doorMap(maze, false);
      const saved = distancesFrom(open, gate.room).get(other) ?? 0;
      expect(saved).toBeGreaterThanOrEqual(3);
      for (const [id, room] of Object.entries(maze.rooms) as [
        RoomId,
        MazeState["rooms"][RoomId],
      ][]) {
        if (id === maze.entrance) continue;
        for (const dir of ["E", "S"] as const) {
          const n = stepFrom(id, dir);
          if (n === maze.entrance || !maze.rooms[n] || room.doors.includes(dir)) continue;
          expect(distancesFrom(open, id).get(n) ?? 0).toBeLessThanOrEqual(saved);
        }
      }
    });
  });

  it("starts with only the entrance visited and nothing cleared", () => {
    each((maze) => {
      for (const [id, room] of Object.entries(maze.rooms) as [
        RoomId,
        MazeState["rooms"][RoomId],
      ][]) {
        expect(room.visited).toBe(id === maze.entrance);
        expect(room.cleared || room.rested).toBe(false);
      }
    });
  });
});

describe("room shape", () => {
  it("follows the doors", () => {
    expect(roomShape(["N"])).toBe("chamber");
    expect(roomShape(["N", "S"])).toBe("corridor");
    expect(roomShape(["E", "W"])).toBe("corridor");
    expect(roomShape(["N", "E"])).toBe("bend");
    expect(roomShape(["N", "E", "S"])).toBe("hall");
    expect(roomShape(["N", "E", "S", "W"])).toBe("hall");
  });
});
