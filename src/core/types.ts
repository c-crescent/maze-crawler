/**
 * Run state: plain, serializable data (TECH.md "State"). The RNG streams are
 * part of it, so a save or a rewind snapshot carries them. Each battle's stream
 * will live on its BattleState (build step 4), seeded as `battle:<room>`.
 * Step 3 adds the maze.
 */

import type { RngState } from "./rng";

export type RunStatus = "active" | "won" | "lost";

export interface RunState {
  seed: string;
  status: RunStatus;
  rng: {
    maze: RngState;
    events: RngState;
  };
}
