/** Battle commands (player actions as data) and the events the screen plays back. */

import type { FormId, MinionKind } from "../tuning";
import type { HexDir, HexId } from "./hex";
import type { AbilityId, Intent, StatusId, UnitId } from "./types";

export type BattleCommand =
  /** Before round 1: swap two party members' starting hexes. */
  | { type: "Swap"; a: UnitId; b: UnitId }
  /** Before round 1: start the fight. */
  | { type: "Begin" }
  /** 1 AP: walk to a hex within Move (TECH.md: a move can't be split). */
  | { type: "Move"; to: HexId }
  /** Take back the unit's last step this turn, as far back as the start of the turn. */
  | { type: "Undo" }
  /** Basic attack with the current weapon (or a form's or minion's natural weapon). */
  | { type: "Attack"; target: UnitId }
  | { type: "Guard" }
  /** The Feral: swap the Bow and the Claws in the bag. */
  | { type: "SwapWeapon" }
  /** The Feral (Skinchanger): into a form, or `null` back to himself. */
  | { type: "Shift"; form: FormId | null }
  /**
   * An ability on a hex: the target unit's hex, an empty hex (Snare), or the
   * user's own hex (Bulwark, Roar). Pounce also names where it lands (`to`);
   * Purify names the debuff it removes.
   */
  | { type: "Ability"; ability: AbilityId; target: HexId; to?: HexId; status?: StatusId }
  /** The Marrow (Dreadlord): raise a minion on an empty adjacent hex. */
  | { type: "Raise"; minion: MinionKind; at: HexId }
  /** In the summon slot: pick the next minion to act. */
  | { type: "Activate"; unit: UnitId }
  /** End the active unit's turn (in the summon slot with no minion picked: end the slot). */
  | { type: "EndTurn" };

export type DamageSource = "attack" | "spell" | "collision" | "snare" | "burning" | "poisoned";

export type BattleEvent =
  | { type: "Swapped"; a: UnitId; b: UnitId }
  | { type: "RoundStarted"; round: number }
  | { type: "TurnStarted"; unit: UnitId }
  | { type: "TurnSkipped"; unit: UnitId }
  | { type: "TurnEnded"; unit: UnitId }
  | { type: "Moved"; unit: UnitId; path: HexId[] }
  | { type: "Undone"; unit: UnitId }
  | {
      type: "Attacked";
      attacker: UnitId;
      target: UnitId;
      counter: boolean;
      hit: boolean;
      crits: number;
    }
  | { type: "AbilityUsed"; unit: UnitId; ability: AbilityId; target: HexId }
  | {
      type: "Damaged";
      unit: UnitId;
      amount: number;
      /** Taken by a Warded shield. */
      absorbed: number;
      hp: number;
      crit: boolean;
      source: DamageSource;
    }
  | { type: "Healed"; unit: UnitId; amount: number; hp: number }
  | { type: "HpLost"; unit: UnitId; amount: number; hp: number }
  | { type: "StatusApplied"; unit: UnitId; status: StatusId; turns: number }
  | { type: "StatusEnded"; unit: UnitId; status: StatusId }
  | { type: "Guarded"; unit: UnitId }
  | { type: "PressureChanged"; unit: UnitId; pressure: number }
  | { type: "Vented"; unit: UnitId }
  | { type: "BloodChanged"; unit: UnitId; blood: number }
  | {
      type: "Knockback";
      unit: UnitId;
      dir: HexDir;
      path: HexId[];
      collided: UnitId | "wall" | null;
    }
  | { type: "Pulled"; unit: UnitId; path: HexId[] }
  | { type: "Leapt"; unit: UnitId; to: HexId }
  | { type: "SnareSet"; at: HexId }
  | { type: "SnareTriggered"; unit: UnitId; at: HexId }
  | { type: "WeaponSwapped"; unit: UnitId }
  | { type: "Shifted"; unit: UnitId; form: FormId | null }
  | { type: "Raised"; unit: UnitId; minion: MinionKind; at: HexId }
  | { type: "Died"; unit: UnitId }
  | { type: "Crumbled"; unit: UnitId }
  | { type: "IntentLocked"; unit: UnitId; intent: Intent }
  | { type: "BattleWon" }
  | { type: "BattleLost" };
