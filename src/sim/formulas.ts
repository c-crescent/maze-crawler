// Pure formulas from the GDD (combat.md: Damage formula, Armor and evasion, Stacking limits;
// characters.md: Levels). Kept free of state so they can be unit-tested directly.
// The numbers live in tuning.ts.
import { TUNING as T } from './tuning';

export const STEP = 0.1; // seconds per fixed step (README: Time model)

/** Depth factor = 1 + tierStep × (tier − 1). Enemy stats and gear base stats use the same steps. */
export function depthFactor(tier: number): number {
  return 1 + T.scaling.tierStep * (tier - 1);
}

/** A tier is 10 regions; depth counts regions cleared. Depth 0–9 is tier 1. */
export function tierOf(depth: number): number {
  return Math.floor(depth / T.scaling.regionsPerTier) + 1;
}

/** Armor and magic resistance: reduction = value / (value + 100 × depth factor). */
export function mitigation(value: number, tier: number): number {
  if (value <= 0) return 0;
  return value / (value + T.combat.armorK * depthFactor(tier));
}

/** Evade chance = evasion / (evasion + attacker's accuracy). No hard cap. */
export function evadeChance(evasion: number, accuracy: number): number {
  if (evasion <= 0) return 0;
  return evasion / (evasion + Math.max(1, accuracy));
}

/**
 * A hit's chance to miss, and its excess hit chance (Q1 a). Accuracy above the base counts as a share of the base at
 * this depth: it first cancels the target's evade chance, and what's left over (`over`) becomes crit damage.
 * `share` scales the evade chance (magic and area hits against the party: Q2 a).
 */
export function aim(evasion: number, extraAccuracy: number, tier: number, share = 1): { miss: number; over: number } {
  const need = share * evadeChance(evasion, baseAccuracy(tier));
  const extra = extraAccuracy / baseAccuracy(tier);
  return { miss: Math.max(0, need - extra), over: Math.max(0, extra - need) };
}

/** Base accuracy for everyone: 100 × depth factor. The party adds Agi and gear on top. */
export function baseAccuracy(tier: number): number {
  return T.combat.baseAccuracy * depthFactor(tier);
}

/**
 * Crit roll (combat.md: Damage formula). Each full 100% of crit chance is a sure crit tier and the rest
 * rolls the next one: crit, overcrit past 100%, red crit past 200% and for every tier above.
 * Each tier adds the crit's extra damage again: ×1.5, ×2, ×2.5… `resist` takes a share off that extra damage.
 * Returns the damage multiplier and the tier (0 none, 1 crit, 2 overcrit, 3 and up red crit).
 */
export function rollCrit(chance: number, critDmgBonus: number, roll: number, resist = 0): { mult: number; level: number } {
  const extra = Math.max(0, T.combat.critMult - 1 + critDmgBonus) * (1 - resist);
  const sure = Math.floor(Math.max(0, chance));
  const level = sure + (roll < chance - sure ? 1 : 0);
  return { mult: 1 + extra * level, level };
}

/**
 * Haste cuts cooldowns directly: cooldown × (1 − net haste), net haste = haste − slow,
 * capped at +75%; below zero it lengthens cooldowns, at most doubling them.
 * Returns how fast timers tick (1 = normal).
 */
export function netHaste(haste: number, slow: number): number {
  return Math.min(T.combat.hasteCap, Math.max(T.combat.slowFloor, haste - slow));
}
export function cooldownRate(haste: number, slow: number): number {
  return 1 / (1 - netHaste(haste, slow));
}

/** Cooldown length after haste, for display. */
export function effectiveCooldown(base: number, haste: number, slow: number): number {
  return base * (1 - netHaste(haste, slow));
}

/** XP to the next level: 50 × level^1.2 (characters.md: Levels). */
export function xpToNext(level: number): number {
  const H = T.hero;
  // FA b: past xpLateFrom, each level costs an extra (level / xpLateFrom)^xpLateExp.
  const late = level > H.xpLateFrom ? Math.pow(level / H.xpLateFrom, H.xpLateExp) : 1;
  return Math.round(H.xpBase * Math.pow(level, H.xpExp) * late);
}
