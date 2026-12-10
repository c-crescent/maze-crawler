/** Player actions as data, and what they report back for the screen to play. */

import type { BattleCommand, BattleEvent } from "./battle/commands";
import type { Dir, RoomId } from "./maze/grid";
import type { RoomType } from "./maze/types";
import type { CharacterId, Stat } from "./tuning";

export type Command =
  /** Walk through an open door of the current room. */
  | { type: "Move"; dir: Dir }
  /** Use the current rest room (once per room; designer, 2026-12-10). */
  | { type: "Rest" }
  /** Anything in the current battle. */
  | { type: "Battle"; command: BattleCommand }
  /** Try the event's skill check with this living member (one try per event). */
  | { type: "AttemptCheck"; member: CharacterId }
  /** Leave the event without a roll; it stays open to come back to (designer, 2026-12-10). */
  | { type: "WalkAway" }
  /** Open the event again while standing in its room after walking away. */
  | { type: "OpenEvent" }
  /** Close the skill-check outcome card. */
  | { type: "CloseOutcome" }
  /** Close the battle results screen and go back to the maze. */
  | { type: "CloseResults" }
  /**
   * Reorder the party (TECH.md: set at run start, changed outside battle; the
   * designer, 2026-12-10: from the maze). All members, the fallen included.
   */
  | { type: "SetPartyOrder"; order: CharacterId[] };

export type GameEvent =
  | { type: "Moved"; from: RoomId; to: RoomId; dir: Dir }
  | { type: "RoomEntered"; room: RoomId; roomType: RoomType; firstVisit: boolean }
  | { type: "BattleStarted"; room: RoomId; enteredFrom: Dir }
  | { type: "EventStarted"; room: RoomId }
  | { type: "Rested"; room: RoomId }
  | { type: "EventWalkedAway"; room: RoomId }
  | {
      type: "CheckRolled";
      room: RoomId;
      member: CharacterId;
      stat: Stat;
      odds: number;
      roll: number;
      success: boolean;
    }
  | { type: "GateOpened"; room: RoomId; dir: Dir }
  /** HP lost outside battle (a failed check). */
  | { type: "MemberHurt"; member: CharacterId; amount: number; hp: number }
  | { type: "MemberDied"; member: CharacterId }
  | { type: "OutcomeClosed"; room: RoomId }
  | { type: "Battle"; event: BattleEvent }
  | { type: "BattleEnded"; room: RoomId; won: boolean }
  | { type: "XpGained"; amount: number; total: number }
  /** Current HP rose with max HP for the living (TECH.md). `subclass`: the level-5 checkpoint was passed. */
  | { type: "LeveledUp"; from: number; to: number; subclass: boolean }
  | { type: "ResultsClosed"; room: RoomId }
  | { type: "PartyOrderSet"; order: CharacterId[] }
  | { type: "RunWon" }
  | { type: "RunLost" };
