import { describe, expect, it } from "vitest";
import type { Command } from "../src/core/commands";
import { apply, replay } from "../src/core/engine";
import { cellView } from "../src/core/maze/fog";
import { type Dir, OPPOSITE, type RoomId, stepFrom } from "../src/core/maze/grid";
import type { MazeState } from "../src/core/maze/types";
import { newRun, runRules } from "../src/core/run/rules";
import type { RunState } from "../src/core/types";

/** Directions along the shortest open path between two rooms. */
function path(maze: MazeState, from: RoomId, to: RoomId): Dir[] {
  const prev = new Map<RoomId, [RoomId, Dir]>();
  const queue: RoomId[] = [from];
  const seen = new Set<RoomId>([from]);
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i] as RoomId;
    if (here === to) break;
    for (const dir of maze.rooms[here]?.doors ?? []) {
      const next = stepFrom(here, dir);
      if (!seen.has(next)) {
        seen.add(next);
        prev.set(next, [here, dir]);
        queue.push(next);
      }
    }
  }
  const dirs: Dir[] = [];
  for (let at = to; at !== from; ) {
    const step = prev.get(at);
    if (!step) throw new Error("no path");
    dirs.unshift(step[1]);
    at = step[0];
  }
  return dirs;
}

/** Clears battles and the event on the way so the walk isn't stopped (steps 4 and 7 do this for real). */
function walk(state: RunState, to: RoomId): RunState {
  let s = state;
  for (const dir of path(s.maze, s.position, to)) {
    const r = apply(runRules, s, { type: "Move", dir });
    if (!r.ok) throw new Error(r.error.message);
    s = r.state;
    if (s.phase.kind !== "maze") {
      const room = s.maze.rooms[s.position];
      if (room) room.cleared = true;
      s = { ...s, phase: { kind: "maze" } };
    }
  }
  return s;
}

const roomsOfType = (run: RunState, type: string) =>
  (Object.keys(run.maze.rooms) as RoomId[]).filter((id) => run.maze.rooms[id]?.type === type);

describe("run in the maze", () => {
  it("starts at the entrance, in the maze, with one Move per door", () => {
    const run = newRun("MOVE0001");
    expect(run.position).toBe(run.maze.entrance);
    expect(run.phase).toEqual({ kind: "maze" });
    const doors = run.maze.rooms[run.maze.entrance]?.doors ?? [];
    expect(runRules.legalCommands(run)).toEqual(doors.map((dir) => ({ type: "Move", dir })));
    expect(newRun("MOVE0001")).toEqual(run);
  });

  it("refuses moving through rock or a shut gate", () => {
    const run = newRun("MOVE0001");
    const doors = run.maze.rooms[run.maze.entrance]?.doors ?? [];
    const wall = (["N", "E", "S", "W"] as const).find((d) => !doors.includes(d));
    expect(wall).toBeDefined();
    expect(apply(runRules, run, { type: "Move", dir: wall as Dir }).ok).toBe(false);

    const atGate = walk(run, run.maze.gate.room);
    expect(apply(runRules, atGate, { type: "Move", dir: atGate.maze.gate.dir }).ok).toBe(false);
  });

  it("moves, counts moves, and marks rooms visited; the first room is never a battle", () => {
    for (let i = 0; i < 50; i++) {
      const run = newRun(`FRST${String(i).padStart(4, "0")}`);
      const first = runRules.legalCommands(run)[0] as Command;
      const r = apply(runRules, run, first);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.state.moves).toBe(1);
      expect(r.state.maze.rooms[r.state.position]?.visited).toBe(true);
      expect(r.events[0]).toMatchObject({ type: "Moved", from: run.maze.entrance });
      expect(r.events.some((e) => e.type === "BattleStarted")).toBe(false);
    }
  });

  it("starts a battle on entering an uncleared battle room, remembering the side entered from", () => {
    const run = newRun("BATL0001");
    const target = roomsOfType(run, "battle")[0] as RoomId;
    const dirs = path(run.maze, run.position, target);
    const before = walk(run, stepFrom(target, OPPOSITE[dirs[dirs.length - 1] as Dir]));
    const last = dirs[dirs.length - 1] as Dir;
    const r = apply(runRules, before, { type: "Move", dir: last });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.phase).toEqual({ kind: "battle", room: target, enteredFrom: OPPOSITE[last] });
    expect(r.events).toContainEqual({
      type: "BattleStarted",
      room: target,
      enteredFrom: OPPOSITE[last],
    });
    expect(runRules.legalCommands(r.state)).toEqual([]);
  });

  it("doesn't restart a cleared battle", () => {
    const run = newRun("BATL0001");
    const target = roomsOfType(run, "battle")[0] as RoomId;
    const there = walk(run, target);
    expect(there.maze.rooms[target]?.cleared).toBe(true);
    const back = there.maze.rooms[target]?.doors[0] as Dir;
    const away = apply(runRules, there, { type: "Move", dir: back });
    if (!away.ok) throw new Error();
    const r = apply(runRules, away.state, { type: "Move", dir: OPPOSITE[back] });
    expect(r.ok && r.state.phase.kind).toBe("maze");
  });

  it("starts the event in the event room", () => {
    const run = newRun("EVNT0001");
    const target = run.maze.gate.room;
    const dirs = path(run.maze, run.position, target);
    const before = walk(run, stepFrom(target, OPPOSITE[dirs[dirs.length - 1] as Dir]));
    const r = apply(runRules, before, { type: "Move", dir: dirs[dirs.length - 1] as Dir });
    expect(r.ok && r.state.phase).toEqual({ kind: "event", room: target });
  });

  it("rests once per rest room, and only there", () => {
    const run = newRun("REST0001");
    const target = roomsOfType(run, "rest")[0] as RoomId;
    const there = walk(run, target);
    expect(runRules.legalCommands(there)).toContainEqual({ type: "Rest" });
    const r = apply(runRules, there, { type: "Rest" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.events).toEqual([{ type: "Rested", room: target }]);
    expect(r.state.maze.rooms[target]?.rested).toBe(true);
    expect(r.state.moves).toBe(there.moves);
    expect(apply(runRules, r.state, { type: "Rest" }).ok).toBe(false);
    expect(apply(runRules, run, { type: "Rest" }).ok).toBe(false);
  });

  it("wins on entering the exit, and then accepts nothing", () => {
    const run = newRun("EXIT0001");
    const won = walk(run, run.maze.exit);
    expect(won.status).toBe("won");
    expect(runRules.legalCommands(won)).toEqual([]);
  });

  it("replays a walk to the same state", () => {
    const run = newRun("REPL0001");
    const target = roomsOfType(run, "rest")[0] as RoomId;
    const commands: Command[] = path(run.maze, run.position, target).map((dir) => ({
      type: "Move",
      dir,
    }));
    const a = replay(runRules, run, commands);
    const b = replay(runRules, newRun("REPL0001"), commands);
    expect(a.state).toEqual(b.state);
  });
});

describe("fog", () => {
  it("shows the entrance, outlines rooms behind its doors, and hides the rest", () => {
    const run = newRun("FOG00001");
    const { maze } = run;
    expect(cellView(maze, maze.entrance)).toMatchObject({ kind: "visited", type: "entrance" });
    const peeked = new Set(
      (maze.rooms[maze.entrance]?.doors ?? []).map((d) => stepFrom(maze.entrance, d)),
    );
    for (const id of Object.keys(maze.rooms) as RoomId[]) {
      if (id === maze.entrance) continue;
      expect(cellView(maze, id).kind).toBe(peeked.has(id) ? "outline" : "unknown");
    }
    expect(cellView(maze, "9,9")).toEqual({ kind: "unknown" });
  });

  it("never shows a room's type before it's entered", () => {
    const run = newRun("FOG00001");
    for (const id of Object.keys(run.maze.rooms) as RoomId[]) {
      const view = cellView(run.maze, id);
      if (view.kind !== "visited") expect(view).not.toHaveProperty("type");
    }
  });

  it("shows the shut gate from both sides and peeks through it", () => {
    const run = newRun("FOG00002");
    const { gate } = run.maze;
    const other = stepFrom(gate.room, gate.dir);
    const atGate = walk(run, gate.room);
    expect(cellView(atGate.maze, gate.room)).toMatchObject({ kind: "visited", gate: gate.dir });
    if (!atGate.maze.rooms[other]?.visited)
      expect(cellView(atGate.maze, other).kind).toBe("outline");
    const atOther = walk(run, other);
    expect(cellView(atOther.maze, other)).toMatchObject({
      kind: "visited",
      gate: OPPOSITE[gate.dir],
    });
  });
});
