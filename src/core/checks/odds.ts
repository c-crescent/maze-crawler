/** Skill checks (GDD §6): odds = 40 + 3 × stat − tier penalty, clamped to 5–100%. */

import { type RngState, rollInt } from "../rng";
import { TUNING } from "../tuning";

export type CheckTier = keyof typeof TUNING.skillChecks.tiers;

export function skillOdds(stat: number, tier: CheckTier): number {
  const k = TUNING.skillChecks;
  return Math.min(k.max, Math.max(k.min, k.base + k.perPoint * stat - k.tiers[tier]));
}

export interface CheckRoll {
  odds: number;
  /** 1–100; the check passes on a roll at or under the odds. */
  roll: number;
  success: boolean;
}

/** Rolls a check. Mutates `rng`: the result is fixed by the saved stream, so a reload can't change it (GDD §6). */
export function rollCheck(rng: RngState, odds: number): CheckRoll {
  const roll = rollInt(rng, 1, 100);
  return { odds, roll, success: roll <= odds };
}
