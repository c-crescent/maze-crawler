/** Battle state: plain, serializable data (TECH.md "State"), RNG stream included. */

import type { Dir, RoomId } from "../maze/grid";
import type { RngState } from "../rng";
import type {
  ArmorWeight,
  CharacterId,
  EnemyKind,
  Force,
  FormId,
  MinionKind,
  Stats,
  WeaponType,
} from "../tuning";
import type { HexId } from "./hex";
import type { BattleMap } from "./map";

export type UnitId = string;
export type Side = "party" | "enemy";
export type UnitKind = CharacterId | EnemyKind | MinionKind;

/** GDD §5 statuses. Injured is Story-only and run-long, so it isn't a battle status in M1. */
export const STATUS_IDS = [
  "burning",
  "poisoned",
  "slowed",
  "rooted",
  "stunned",
  "exposed",
  "weakened",
  "blinded",
  "guarded",
  "warded",
  "regenerating",
  "hastened",
] as const;
export type StatusId = (typeof STATUS_IDS)[number];

export const DEBUFFS: readonly StatusId[] = [
  "burning",
  "poisoned",
  "slowed",
  "rooted",
  "stunned",
  "exposed",
  "weakened",
  "blinded",
];

export interface StatusState {
  /**
   * Rounds left; ticks down at the end of the unit's own turn, including the
   * turn it was applied in (a Snare sprung on an enemy's move: "Rooted for 2
   * rounds, through its next turn").
   */
  turns: number;
  /** Poisoned stacks. */
  stacks?: number;
  /** Burning damage or a Warded shield's remaining points (potency included). */
  amount?: number;
  /** Guarded: ends when this unit's next turn starts (the unit itself, or the Ironclad for Bulwark). */
  until?: UnitId;
}

export type AbilityId =
  | "drain"
  | "piston"
  | "haul"
  | "bulwark"
  | "pinningShot"
  | "snare"
  | "roar"
  | "pounce"
  | "bloom"
  | "purify"
  | "hexOfRot"
  | "bloodWard"
  | "graveGrasp";

export interface TurnFlags {
  /** Guard was used this turn (once per turn). */
  guarded: boolean;
  /** Shifted form this turn (once per turn). */
  shifted: boolean;
}

export interface Unit {
  id: UnitId;
  side: Side;
  kind: UnitKind;
  force: Force;
  /** Divine damage does extra to undead (the Marrow and its minions). */
  undead: boolean;
  /** Sets spell power. Party: the shared level; minions: the Marrow's; enemies: the band's expected level. */
  level: number;
  /** Stats without form changes. */
  stats: Stats;
  /** Max HP without form changes. */
  maxHp: number;
  hp: number;
  /** Sheet Move (a form uses its own). */
  move: number;
  /** null: a natural weapon (forms, minions) using spell power at range 1. */
  weapon: { type: WeaponType; power: number } | null;
  /** The spare weapon in the party bag (the Feral's Claws, the Ironclad's Warhammer); swapping costs 1 AP. */
  spare: WeaponType | null;
  /** Worn armor; `band` sets its defense. Forms use a hide of their own at the same band. */
  armor: { weight: ArmorWeight; band: number } | null;
  pos: HexId;
  alive: boolean;
  statuses: Partial<Record<StatusId, StatusState>>;
  /** The round each ability is ready again (used in round n, ready in n + cooldown). */
  cooldowns: Partial<Record<AbilityId, number>>;
  /** The last round this unit countered (counters are once per round). */
  counteredRound: number;
  ap: number;
  turn: TurnFlags;
  /** Has its level-5 subclass (Juggernaut, Skinchanger, Dreadlord). */
  subclass: boolean;
  /** Ironclad. */
  pressure: number;
  /** Marrow. */
  blood: number;
  /** Feral (Skinchanger). */
  form: FormId | null;
  /** Minions: the Marrow that raised them. */
  summoner: UnitId | null;
}

/** An enemy's locked plan (TECH.md "Turns"). */
export type Intent = { kind: "attack"; target: UnitId } | { kind: "advance" };

/** One turn on the timeline; a summoner's minions share one slot right after it. */
export type Slot = { kind: "unit"; unit: UnitId } | { kind: "summons"; owner: UnitId };

export type BattlePhase = "deploy" | "fight" | "won" | "lost";

export interface BattleState {
  room: RoomId;
  band: number;
  /** The party's shared level. */
  level: number;
  map: BattleMap;
  partySide: Dir;
  enemySide: Dir;
  /** Spawn order: the party in party order, then enemies, then minions as raised. */
  units: Unit[];
  phase: BattlePhase;
  round: number;
  /** This round's timeline, set when the round starts (GDD §5: the shown order never changes mid-round). */
  order: Slot[];
  /** Index into `order` of the current slot (−1 before round 1). */
  slot: number;
  /** Whose turn it is; null in a summon slot until the player picks a minion. */
  active: UnitId | null;
  /** Minions that have acted in the current summon slot. */
  summonsActed: UnitId[];
  intents: Record<UnitId, Intent>;
  /** The Feral's hidden trap (one at a time). */
  snare: HexId | null;
  rng: RngState;
  /** For new unit ids (minions). */
  nextId: number;
  /**
   * The state before each step of the current party turn, oldest first, each as
   * JSON text without its own `history`. Undo restores the latest, so a turn
   * can be taken back step by step to its start, and no further. The random
   * stream is part of the snapshot, so redoing a step gives the same result.
   */
  history: string[];
}
