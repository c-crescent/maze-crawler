/**
 * The win and lose screens' run summary (designer, 2026-12-10): worked out
 * from the run state, so nothing extra is saved.
 */

import type { CharacterId } from "../tuning";
import type { RunState } from "../types";

export interface RunSummary {
  status: RunState["status"];
  seed: string;
  moves: number;
  level: number;
  /** Rooms entered at least once, out of all rooms in the maze. */
  roomsVisited: number;
  roomsTotal: number;
  battlesWon: number;
  battlesTotal: number;
  /** In party order. */
  survived: CharacterId[];
  fell: CharacterId[];
}

export function runSummary(state: RunState): RunSummary {
  const rooms = Object.values(state.maze.rooms);
  const battles = rooms.filter((r) => r.type === "battle");
  const members = state.party.members;
  return {
    status: state.status,
    seed: state.seed,
    moves: state.moves,
    level: state.party.level,
    roomsVisited: rooms.filter((r) => r.visited).length,
    roomsTotal: rooms.length,
    battlesWon: battles.filter((r) => r.cleared).length,
    battlesTotal: battles.length,
    survived: members.filter((m) => m.alive).map((m) => m.id),
    fell: members.filter((m) => !m.alive).map((m) => m.id),
  };
}
