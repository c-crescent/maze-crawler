/**
 * Run state: plain, serializable data (TECH.md "State"). The RNG streams are
 * part of it, so a save or a rewind snapshot carries them. Each battle's stream
 * will live on its BattleState (build step 4), seeded as `battle:<room>`.
 */

import type { Dir, RoomId } from "./maze/grid";
import type { MazeState } from "./maze/types";
import type { RngState } from "./rng";

export type RunStatus = "active" | "won" | "lost";

/**
 * What the run is waiting on. Battles (step 4) and the event (step 7) have no
 * commands yet, so a run that enters one stops there for now.
 */
export type Phase =
  | { kind: "maze" }
  /** `enteredFrom`: the side of the room the party came in by (it deploys there). */
  | { kind: "battle"; room: RoomId; enteredFrom: Dir }
  | { kind: "event"; room: RoomId };

export interface RunState {
  seed: string;
  status: RunStatus;
  phase: Phase;
  maze: MazeState;
  /** The room the party is in. */
  position: RoomId;
  /** Room moves made (for the threat clock after M1). */
  moves: number;
  rng: {
    maze: RngState;
    events: RngState;
  };
}
