// Pure formulas from the GDD (combat.md: Damage formula, Armor and evasion, Stacking limits;
// characters.md: Levels). Kept free of state so they can be unit-tested directly.

export const STEP = 0.1; // seconds per fixed step (README: Time model)
export const CATCH_UP_CAP = 600; // real seconds (10 minutes)

/** Depth factor = 1 + 0.5 × (tier − 1). Enemy stats and gear base stats use the same steps. */
export function depthFactor(tier: number): number {
  return 1 + 0.5 * (tier - 1);
}

/** A tier is 10 regions; depth counts regions cleared. Depth 0–9 is tier 1. */
export function tierOf(depth: number): number {
  return Math.floor(depth / 10) + 1;
}

/** Armor and magic resistance: reduction = value / (value + 100 × depth factor). */
export function mitigation(value: number, tier: number): number {
  if (value <= 0) return 0;
  return value / (value + 100 * depthFactor(tier));
}

/** Evade chance = evasion / (evasion + attacker's accuracy). No hard cap. */
export function evadeChance(evasion: number, accuracy: number): number {
  if (evasion <= 0) return 0;
  return evasion / (evasion + Math.max(1, accuracy));
}

/** Base accuracy for everyone: 100 × depth factor. The party adds Agi and gear on top. */
export function baseAccuracy(tier: number): number {
  return 100 * depthFactor(tier);
}

export const BASE_CRIT_MULT = 1.5;

/**
 * Crit roll. Below 100% it's a normal roll. Past 100% every hit crits and the extra
 * chance rolls an overcrit, which applies the crit multiplier twice.
 * Returns the damage multiplier and the crit level (0 none, 1 crit, 2 overcrit).
 */
export function rollCrit(chance: number, critDmgBonus: number, roll: number): { mult: number; level: 0 | 1 | 2 } {
  const m = BASE_CRIT_MULT + critDmgBonus;
  if (chance >= 1) {
    return roll < chance - 1 ? { mult: m * m, level: 2 } : { mult: m, level: 1 };
  }
  return roll < chance ? { mult: m, level: 1 } : { mult: 1, level: 0 };
}

/**
 * Haste cuts cooldowns directly: cooldown × (1 − net haste), net haste = haste − slow,
 * capped at +75%; below zero it lengthens cooldowns, at most doubling them.
 * Returns how fast timers tick (1 = normal).
 */
export function netHaste(haste: number, slow: number): number {
  return Math.min(0.75, Math.max(-1, haste - slow));
}
export function cooldownRate(haste: number, slow: number): number {
  return 1 / (1 - netHaste(haste, slow));
}

/** Cooldown length after haste, for display. */
export function effectiveCooldown(base: number, haste: number, slow: number): number {
  return base * (1 - netHaste(haste, slow));
}

export const ENEMY_DEAL_LESS_CAP = 0.5;
export const PARTY_TAKE_LESS_CAP = 0.75;

/** XP to the next level: 50 × level^1.2 (characters.md: Levels). */
export function xpToNext(level: number): number {
  return Math.round(50 * Math.pow(level, 1.2));
}

/** Back-row melee penalty (combat.md: Targeting). */
export const BACK_ROW_MELEE_MULT = 0.5;

/** Targeting weights. */
export const FRONT_WEIGHT = 3;
export const BACK_WEIGHT = 1;
