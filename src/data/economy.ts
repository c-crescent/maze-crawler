import { expectedSkillLevel } from './numbers';

/** XP, Gold and prices. XP1-XP7, PC2 and SH fix the shape; the exact amounts are EC1-EC3 (mvp.md). */
export const MAX_FLOOR = 100;
/** The seven regions end here. Below it every floor is a random one of them (RG2). */
export const MAPPED_FLOORS = 70;
export const BAG_SIZE = 20;
export const FLASK_SLOTS = 5;
export const STARTING_GOLD = 80; // four level 1 skills at 20 each (SH4 c)

export const UNITS = { normal: 1, rare: 3, elite: 4, boss: 15 };
const XP_PER_UNIT = 10;
export const unitAt = (level: number) => 1.08 ** (level - 1);
/** Units in one floor at matching depth: about 6 normal fights, 1-2 elites and the boss (XP1 a). */
const UNITS_PER_FLOOR = 44;
export const xpForUnits = (units: number, enemyLevel: number) => units * XP_PER_UNIT * unitAt(enemyLevel);
/** One floor's XP up to level 70, rising evenly to three floors' at level 99 (CL1 a). */
export const floorsPerLevel = (level: number) => 1 + (2 * Math.max(0, level - 70)) / 29;
export const xpToNext = (level: number) => Math.round(UNITS_PER_FLOOR * XP_PER_UNIT * unitAt(level) * floorsPerLevel(level));
/** 10% less XP per level the enemy is below you, down to 20% (XP3 a). */
export const xpShare = (level: number, enemyLevel: number) => Math.max(0.2, 1 - 0.1 * Math.max(0, level - enemyLevel));
export const DEATH_XP = 0.1;

/** Skill XP: the same XP, on a curve that follows the expected pace: level 3.5 at floor 10, 9 at 30, 20 at 70 (WD4). */
export const MAX_SKILL_LEVEL = 20;
const floorFor = (skillLevel: number) => {
  let lo = 1;
  let hi = 70;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (expectedSkillLevel(mid) < skillLevel) lo = mid;
    else hi = mid;
  }
  return hi;
};
const SKILL_XP = Array.from({ length: MAX_SKILL_LEVEL }, (_, i) => (i === 0 ? 0 : Math.round((UNITS_PER_FLOOR * XP_PER_UNIT * (unitAt(floorFor(i + 1)) - 1)) / 0.08)));
export const skillLevel = (xp: number) => SKILL_XP.filter((x) => xp >= x).length;
export const skillXpAt = (level: number) => SKILL_XP[level - 1] ?? Infinity;

/** Gold drops per unit; a floor at matching depth buys about 5 skills or supports of its tier. */
export const goldForUnits = (units: number, enemyLevel: number) => units * 2.2 * unitAt(enemyLevel);
/** A sold scroll gives a quarter of its merchant price. */
export const SCROLL_RESALE = 0.25;
/** One roll per fight won, and the share of the expected skill level it has (SB4 a). */
export const SCROLL_DROPS = { normal: 0.04, elite: 0.12, boss: 0.25, from: 0.5, to: 0.75 };
/** Places for scrolls that travel with you and gain XP unused (SB3 a). */
export const SPARE_PLACES = 5;
export const PRICES: Record<number, number> = { 1: 20, 5: 27, 10: 40, 20: 85, 35: 180 };

/** Prices and sale values rise 8% per item level, like Gold drops (GL5 b, CP1 a). */
export const priceAt = (atLevel1: number, itemLevel: number) => Math.round(atLevel1 * unitAt(itemLevel));
/** What the merchant asks at item level 1 (GL5 b). */
export const MERCHANT = { magic: 12.5, rare: 50, flask: 7.5 };
/** Selling gives this much Gold, salvaging this many Scraps. Flasks count as Common. */
const RESALE = { common: 1, magic: 3, rare: 10, unique: 20 };
export const resale = (kind: keyof typeof RESALE | 'flask', itemLevel: number) => priceAt(RESALE[kind === 'flask' ? 'common' : kind], itemLevel);

/** What an attempt at a god's trial costs, after the free first one (CG1 a): about 4 floors of Gold. */
export const trialPrice = (level: number) => priceAt(400, level);

/** The floor map. 8-10 nodes from start to boss, across 3-4 lanes (M2 a allows 8-12). */
export const MAP = { minLength: 8, maxLength: 10, lanes: 4, eliteChance: 0.17, firstEliteLayer: 2, rareChance: 0.2 };
