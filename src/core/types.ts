/**
 * Run state: plain, serializable data (TECH.md "State"). The RNG streams are
 * part of it, so a save or a rewind snapshot carries them. Each battle's stream
 * lives on its BattleState, seeded as `battle:<room>`.
 */

import type { BattleState } from "./battle/types";
import type { Dir, RoomId } from "./maze/grid";
import type { MazeState } from "./maze/types";
import type { RngState } from "./rng";
import type { CharacterId, WeaponType } from "./tuning";

export type RunStatus = "active" | "won" | "lost";

/**
 * What the run is waiting on. The event (step 7) has no commands yet, so a run
 * that enters it stops there for now.
 */
export type Phase =
  | { kind: "maze" }
  /** `enteredFrom`: the side of the room the party came in by (it deploys there). */
  | { kind: "battle"; room: RoomId; enteredFrom: Dir; battle: BattleState }
  | { kind: "event"; room: RoomId };

/** A party member between battles. Classic only (TECH.md): the dead stay dead for the run. */
export interface Member {
  id: CharacterId;
  hp: number;
  alive: boolean;
  /** Equipped weapon and the spare in the bag (the Feral's Claws), kept as left at a battle's end. */
  weapon: WeaponType;
  spare: WeaponType | null;
}

export interface Party {
  /** The shared level (GDD §4); XP and level-ups arrive in build step 6. */
  level: number;
  /** In party order (it sets deployment). */
  members: Member[];
}

export interface RunState {
  seed: string;
  status: RunStatus;
  phase: Phase;
  maze: MazeState;
  /** The room the party is in. */
  position: RoomId;
  /** Room moves made (for the threat clock after M1). */
  moves: number;
  party: Party;
  rng: {
    maze: RngState;
    events: RngState;
  };
}
