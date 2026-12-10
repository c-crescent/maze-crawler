/**
 * Fog with an adjacent peek (GDD §6): visited rooms show their type and doors;
 * rooms behind a door of a visited room (the gate included) show as outlines
 * with no type; everything else, rock included, is unknown.
 */

import { type Dir, OPPOSITE, type RoomId, stepFrom } from "./grid";
import type { MazeState, RoomType } from "./types";

export type CellView =
  | { kind: "unknown" }
  | { kind: "outline" }
  | { kind: "visited"; type: RoomType; doors: Dir[]; gate: Dir | null };

/** The doors of a room as the player sees them: open doors plus a shut gate. */
function gateDir(maze: MazeState, id: RoomId): Dir | null {
  const { gate } = maze;
  if (gate.open) return null;
  if (gate.room === id) return gate.dir;
  const other = stepFrom(gate.room, gate.dir);
  if (other === id) return OPPOSITE[gate.dir];
  return null;
}

export function cellView(maze: MazeState, id: RoomId): CellView {
  const room = maze.rooms[id];
  if (!room) return { kind: "unknown" };
  if (room.visited) {
    return { kind: "visited", type: room.type, doors: room.doors, gate: gateDir(maze, id) };
  }
  for (const [nid, n] of Object.entries(maze.rooms) as [RoomId, (typeof maze.rooms)[RoomId]][]) {
    if (!n.visited) continue;
    const g = gateDir(maze, nid);
    for (const dir of g ? [...n.doors, g] : n.doors) {
      if (stepFrom(nid, dir) === id) return { kind: "outline" };
    }
  }
  return { kind: "unknown" };
}
