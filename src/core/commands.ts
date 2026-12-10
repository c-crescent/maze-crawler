/** Player actions as data, and what they report back for the screen to play. */

import type { BattleCommand, BattleEvent } from "./battle/commands";
import type { Dir, RoomId } from "./maze/grid";
import type { RoomType } from "./maze/types";

export type Command =
  /** Walk through an open door of the current room. */
  | { type: "Move"; dir: Dir }
  /** Use the current rest room (once per room; designer, 2026-12-10). */
  | { type: "Rest" }
  /** Anything in the current battle. */
  | { type: "Battle"; command: BattleCommand }
  /**
   * Stand-in until the event arrives (build step 7): leave the event room. It
   * counts as resolved and the gate stays shut.
   */
  | { type: "LeaveEvent" }
  /** Close the battle results screen and go back to the maze. */
  | { type: "CloseResults" };

export type GameEvent =
  | { type: "Moved"; from: RoomId; to: RoomId; dir: Dir }
  | { type: "RoomEntered"; room: RoomId; roomType: RoomType; firstVisit: boolean }
  | { type: "BattleStarted"; room: RoomId; enteredFrom: Dir }
  | { type: "EventStarted"; room: RoomId }
  | { type: "Rested"; room: RoomId }
  | { type: "EventLeft"; room: RoomId }
  | { type: "Battle"; event: BattleEvent }
  | { type: "BattleEnded"; room: RoomId; won: boolean }
  | { type: "XpGained"; amount: number; total: number }
  /** Current HP rose with max HP for the living (TECH.md). `subclass`: the level-5 checkpoint was passed. */
  | { type: "LeveledUp"; from: number; to: number; subclass: boolean }
  | { type: "ResultsClosed"; room: RoomId }
  | { type: "RunWon" }
  | { type: "RunLost" };
