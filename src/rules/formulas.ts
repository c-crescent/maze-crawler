import { RULES } from '../data/numbers';

const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

/** Share of a physical hit that armour stops (AR2). */
export const armourReduction = (armour: number, hit: number): number =>
  armour <= 0 || hit <= 0 ? 0 : Math.min(RULES.armourCap, armour / (armour + RULES.armourFactor * hit));

/** Chance to evade an attack (NU). */
export const evadeChance = (accuracy: number, evasion: number): number =>
  clamp(1 - (accuracy * 1.25) / (accuracy + (evasion / 5) ** 0.9), 0, RULES.evadeCap);

export const hitChance = (accuracy: number, evasion: number): number => 1 - evadeChance(accuracy, evasion);

/** Chance that a hit stuns you, from the share of your max life it takes (SR2). */
export function stunChance(lifeShare: number, melee: boolean): number {
  const c = lifeShare * RULES.stunPerLifeShare * (melee ? RULES.stunMelee : 1);
  return c <= RULES.stunMinimum ? 0 : Math.min(1, c);
}

/** How strong a shock is, from the share of max life the lightning damage takes: nothing below 5%, at most 50% (SH). */
export function shockSize(lifeShare: number): number {
  const size = 0.5 * Math.max(0, lifeShare) ** 0.4;
  return size < 0.05 ? 0 : Math.min(0.5, size);
}
