/** Display names for units, abilities, and statuses. Pure (no DOM), so tests can use it. */

import type { AbilityId, BattleState, StatusId, Unit, UnitId } from "../../core/battle/types";
import { isMinion } from "../../core/battle/units";
import type { FormId, WeaponType } from "../../core/tuning";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const ABILITY_NAMES: Record<AbilityId, string> = {
  piston: "Piston Strike",
  haul: "Haul",
  bulwark: "Bulwark",
  pinningShot: "Pinning Shot",
  snare: "Snare",
  roar: "Roar",
  pounce: "Pounce",
  bloom: "Bloom",
  purify: "Purify",
  drain: "Drain",
  hexOfRot: "Hex of Rot",
  bloodWard: "Blood Ward",
  graveGrasp: "Grave Grasp",
};

export const STATUS_NAMES: Record<StatusId, string> = {
  burning: "Burning",
  poisoned: "Poisoned",
  slowed: "Slowed",
  rooted: "Rooted",
  stunned: "Stunned",
  exposed: "Exposed",
  weakened: "Weakened",
  blinded: "Blinded",
  guarded: "Guarded",
  warded: "Warded",
  regenerating: "Regenerating",
  hastened: "Hastened",
};

export const FORM_NAMES: Record<FormId, string> = { bear: "Bear", wolf: "Wolf", stag: "Stag" };

const WEAPON_NAMES: Partial<Record<WeaponType, string>> = {
  swordShield: "Sword and Shield",
  dualPistols: "Dual Pistols",
};
export function weaponName(w: WeaponType): string {
  return WEAPON_NAMES[w] ?? cap(w);
}

/** Enemies and minions of the same kind get numbers ("Brute 2"); a kind with one unit doesn't. */
function numbered(state: BattleState, u: Unit): number | null {
  if (u.side === "party" && !isMinion(u)) return null;
  const same = state.units.filter((x) => x.kind === u.kind && x.side === u.side);
  if (same.length < 2) return null;
  return same.indexOf(u) + 1;
}

export function unitName(state: BattleState, id: UnitId): string {
  const u = state.units.find((x) => x.id === id);
  if (!u) return id;
  const n = numbered(state, u);
  return n === null ? cap(u.kind) : `${cap(u.kind)} ${n}`;
}

/** One or two characters for the board token. */
export function unitToken(state: BattleState, u: Unit): string {
  const n = numbered(state, u);
  const letter = u.kind.charAt(0).toUpperCase();
  return n === null ? letter : `${letter}${n}`;
}
