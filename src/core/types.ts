/**
 * Run state: plain, serializable data (TECH.md "State"). The RNG streams are
 * part of it, so a save or a rewind snapshot carries them. Each battle's stream
 * lives on its BattleState, seeded as `battle:<room>`.
 */

import type { BattleState } from "./battle/types";
import type { Dir, RoomId } from "./maze/grid";
import type { MazeState } from "./maze/types";
import type { RngState } from "./rng";
import type { CharacterId, Stat, WeaponType } from "./tuning";

export type RunStatus = "active" | "won" | "lost";

/** What the run is waiting on. */
export type Phase =
  | { kind: "maze" }
  /** `enteredFrom`: the side of the room the party came in by (it deploys there). */
  | { kind: "battle"; room: RoomId; enteredFrom: Dir; battle: BattleState }
  /** The rusted gate's choice: who tries, or walk away. */
  | { kind: "event"; room: RoomId }
  /**
   * After a skill-check roll (designer, 2026-12-10: a saved card, like the
   * battle results). `CloseOutcome` goes back to the maze, or to the lose
   * screen if the attempt killed the last living character.
   */
  | {
      kind: "outcome";
      room: RoomId;
      member: CharacterId;
      stat: Stat;
      odds: number;
      roll: number;
      success: boolean;
      /** HP the attempter lost (0 on a success). */
      hpLost: number;
      died: boolean;
      /** XP the party gained, and the levels before and after it. */
      xp: number;
      fromLevel: number;
      toLevel: number;
    }
  /**
   * After a won battle (designer, 2026-12-10: a saved phase): the battle
   * results screen. `CloseResults` goes back to the maze. The levels are the
   * party's before and after the battle's XP.
   */
  | { kind: "results"; room: RoomId; xp: number; fromLevel: number; toLevel: number };

/** A party member between battles. Classic only (TECH.md): the dead stay dead for the run. */
export interface Member {
  id: CharacterId;
  hp: number;
  alive: boolean;
  /** Equipped weapon and the spare in the bag (the Feral's Claws, the Ironclad's Warhammer), kept as left at a battle's end. */
  weapon: WeaponType;
  spare: WeaponType | null;
}

export interface Party {
  /** The shared level (GDD §4), at most the cap. */
  level: number;
  /** The shared XP total; past the cap it is kept but does nothing (TECH.md). */
  xp: number;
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
