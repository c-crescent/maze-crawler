/** Skill checks (GDD §6): odds = 40 + 3 × stat − tier penalty, clamped to 5–100%. */

import { TUNING } from "../tuning";

export type CheckTier = keyof typeof TUNING.skillChecks.tiers;

export function skillOdds(stat: number, tier: CheckTier): number {
  const k = TUNING.skillChecks;
  return Math.min(k.max, Math.max(k.min, k.base + k.perPoint * stat - k.tiers[tier]));
}
