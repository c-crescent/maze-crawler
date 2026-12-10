import type { Dir, RoomId } from "./grid";

export type RoomType = "entrance" | "exit" | "battle" | "event" | "rest" | "empty";

export interface Room {
  x: number;
  y: number;
  type: RoomType;
  /** Steps from the entrance along open doors at generation (the gate counts as shut). */
  distance: number;
  /** Difficulty band, fixed at generation. M1 has bands 1–2. */
  band: 1 | 2;
  /** Open doors, in N/E/S/W order. The gate joins this list once it opens. */
  doors: Dir[];
  visited: boolean;
  /** Battle won or event resolved. Cleared rooms stay cleared. */
  cleared: boolean;
  /** Rest rooms: the Rest command was used. */
  rested: boolean;
}

/** The rusted gate (TECH.md): a shut door on the event room that opens as a shortcut. */
export interface Gate {
  room: RoomId;
  dir: Dir;
  open: boolean;
}

export interface MazeState {
  size: number;
  /** Rooms only; any grid cell not listed is rock. */
  rooms: Record<RoomId, Room>;
  entrance: RoomId;
  exit: RoomId;
  gate: Gate;
}
