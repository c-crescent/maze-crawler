import type { Command, GameEvent } from "../commands";
import type { Rules } from "../engine";
import { generateMaze } from "../maze/generate";
import { type Dir, OPPOSITE, stepFrom } from "../maze/grid";
import { streamState } from "../rng";
import type { RunState } from "../types";

export function newRun(seed: string): RunState {
  const mazeRng = streamState(seed, "maze");
  const maze = generateMaze(mazeRng);
  return {
    seed,
    status: "active",
    phase: { kind: "maze" },
    maze,
    position: maze.entrance,
    moves: 0,
    rng: { maze: mazeRng, events: streamState(seed, "events") },
  };
}

export const runRules: Rules<RunState, Command, GameEvent> = {
  legalCommands(state) {
    if (state.status !== "active" || state.phase.kind !== "maze") return [];
    const room = state.maze.rooms[state.position];
    if (!room) return [];
    const out: Command[] = room.doors.map((dir) => ({ type: "Move", dir }));
    if (room.type === "rest" && !room.rested) out.push({ type: "Rest" });
    return out;
  },

  resolve(draft, command) {
    switch (command.type) {
      case "Move":
        return move(draft, command.dir);
      case "Rest":
        return rest(draft);
    }
  },
};

function move(draft: RunState, dir: Dir): GameEvent[] {
  const from = draft.position;
  const to = stepFrom(from, dir);
  const room = draft.maze.rooms[to];
  if (!room) throw new Error(`move: no room at ${to}`);
  const firstVisit = !room.visited;
  room.visited = true;
  draft.position = to;
  draft.moves += 1;
  const events: GameEvent[] = [
    { type: "Moved", from, to, dir },
    { type: "RoomEntered", room: to, roomType: room.type, firstVisit },
  ];
  if (room.type === "exit") {
    draft.status = "won";
    events.push({ type: "RunWon" });
  } else if (room.type === "battle" && !room.cleared) {
    draft.phase = { kind: "battle", room: to, enteredFrom: OPPOSITE[dir] };
    events.push({ type: "BattleStarted", room: to, enteredFrom: OPPOSITE[dir] });
  } else if (room.type === "event" && !room.cleared) {
    draft.phase = { kind: "event", room: to };
    events.push({ type: "EventStarted", room: to });
  }
  return events;
}

function rest(draft: RunState): GameEvent[] {
  const room = draft.maze.rooms[draft.position];
  if (!room) throw new Error("rest: no room");
  room.rested = true;
  // The 50% heal (TUNING.rest.healPercent) lands once the party has HP (step 4).
  return [{ type: "Rested", room: draft.position }];
}
