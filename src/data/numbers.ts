/**
 * Every combat number, from docs/gdd. Codes such as "AR2" name the decision in the docs.
 * Entries marked GAP belong to the test screens and aren't in the docs.
 */
import { geo, lin, line, onward, past20, steps, type Curve } from './curves';

// ---------- Your character (character.md) ----------
export const CHARACTER = {
  baseLife: 50,
  lifePerLevel: 12,
  baseMana: 40,
  manaPerLevel: 6,
  accuracyPerLevel: 2, // WE3
  baseEvasion: 15,
  attributes: { strength: 32, dexterity: 14, intelligence: 14 },
  perStrength: { life: 0.5, meleePhysical: 0.002 },
  perDexterity: { accuracy: 2, evasion: 0.002 },
  perIntelligence: { mana: 0.5, ward: 0.001 },
  maxLevel: 100,
  supportSlotLevels: [1, 1, 10, 25, 40],
  /** Support slots of your second and third skill place (SB2 b). */
  otherSlots: 3,
  resistancePenaltyPerRegion: 0.1, // DF2 b
};

// ---------- Combat rules (combat.md) ----------
export const RULES = {
  actionTime: 100,
  manaRefill: 0.02,
  armourFactor: 5, // AR2
  armourCap: 0.9,
  resistanceCap: 0.75,
  resistanceCapLimit: 0.9,
  blockCap: 0.75,
  blockCapLimit: 0.9,
  dualWieldBlock: 0.15,
  dualWieldSpeed: 1.1, // DW2
  dualCleaveShare: 0.6,
  evadeCap: 0.95,
  critDamage: 1.5,
  lifestealTurns: 3,
  lifestealCap: 0.1,
  wardRecharge: 1 / 3, // WE2
  wardRechargeDelay: 2,
  stunTime: 100, // SR1
  stunPerLifeShare: 2, // SR2
  stunMelee: 1.25,
  stunMinimum: 0.2,
  bossStunFactor: 0.5,
  bossStunImmunity: 3, // BO3
  /** After a boss stuns you, no enemy can for this many of your actions (EB3). */
  stunImmunityFromBoss: 3,
  chillSlow: 0.3,
  chillSlowBoss: 0.15, // BO2
  chillActions: 3,
  bleed: { perTurn: 0.7, turns: 5, approaching: 3 },
  burn: { perTurn: 1.25, turns: 4 },
  dotCritBonus: 1.5,
  poison: { perTurn: 0.3, turns: 2 },
  shockTurns: 2,
  dread: 0.06, dreadStacks: 15, dreadTurns: 2,
  /** What enemies' damage over time keeps on you: burn 72% less, bleed 86% less, poison 50% less (BU, SH). */
  enemyDots: { burn: 0.28, bleed: 0.14, poison: 0.5 },
  regenTurnsAfterFight: 5, // SR3
  /** FR5 a */
  normalAttackShare: 1,
  /** A pack facing a totem in front goes for it this often (FR3 a). */
  totemTauntChance: 0.5,
};

// ---------- Benchmarks (gear.md) ----------
/** What each level past 20 adds: 13% to spells, 5% to attacks (OV3 a). */
export const PAST_20 = { spell: 1.13, attack: 1.05 };
const spell = (c: Curve) => past20(c, PAST_20.spell);
const attack = (c: Curve) => past20(c, PAST_20.attack);
export const spellBenchmark = spell(geo(12.5, 2400));
export const spellSpread = 0.2; // 10-15 around 12.5
export const attackShare = attack(geo(1.9, 6));
export const attackMana = geo(7, 13);
export const spellMana = geo(5, 20);
export const expectedSkillLevel = line([[1, 1], [10, 3.5], [20, 6], [30, 9], [70, 20]]); // WD4
export const expectedLife = line([[1, 66], [10, 250], [20, 580], [30, 1100], [50, 2300], [70, 3500], [100, 5300]]); // HL1, 0.4/climb.md

// ---------- Weapons (gear.md) ----------
export type WeaponType = 'dao' | 'sceptre' | 'flail' | 'dagger' | 'sword' | 'axe' | 'hammer' | 'spear' | 'staff';
export interface WeaponBase { name: string; hands: 1 | 2; speed: number; crit: number }
export const WEAPONS: Record<WeaponType, WeaponBase> = {
  dao: { name: 'Dao', hands: 1, speed: 105, crit: 0.05 },
  sceptre: { name: 'Sceptre', hands: 1, speed: 100, crit: 0.07 },
  flail: { name: 'Flail', hands: 1, speed: 95, crit: 0.05 },
  dagger: { name: 'Dagger', hands: 1, speed: 110, crit: 0.085 },
  sword: { name: 'Sword', hands: 2, speed: 105, crit: 0.05 },
  axe: { name: 'Axe', hands: 2, speed: 95, crit: 0.05 },
  hammer: { name: 'Hammer', hands: 2, speed: 90, crit: 0.05 },
  spear: { name: 'Spear', hands: 2, speed: 95, crit: 0.08 },
  staff: { name: 'Staff', hands: 2, speed: 95, crit: 0.08 },
};
export const WEAPON_DAMAGE = {
  1: { min: line([[1, 5], [10, 9], [20, 15], [30, 23], [50, 37], [70, 51]]), max: line([[1, 10], [10, 19], [20, 31], [30, 45], [50, 75], [70, 103]]) },
  2: { min: line([[1, 8], [10, 16], [20, 24], [30, 38], [50, 65], [70, 105]]), max: line([[1, 16], [10, 26], [20, 40], [30, 62], [50, 109], [70, 175]]) },
};
/** Crit chance of skills that use no weapon (WC2). */
export const NO_WEAPON_CRIT = 0.05;

// ---------- Armour pieces (gear.md): body, helmet, gloves, boots, shield ----------
export type DefenceLine = 'armour' | 'evasion' | 'ward' | 'armour-evasion' | 'armour-ward' | 'evasion-ward';
type Row = readonly [number, number, number, number, number];
export interface DefenceTable { armour?: Row[]; evasion?: Row[]; ward?: Row[] }
export const DEFENCE_ITEM_LEVELS = [1, 10, 20, 30, 40, 50, 60, 70];
export const DEFENCES: Record<DefenceLine, DefenceTable> = {
  armour: { armour: [[23, 11, 8, 8, 10], [78, 44, 38, 37, 42], [198, 104, 44, 73, 104], [302, 140, 86, 86, 248], [401, 216, 142, 133, 249], [540, 254, 164, 176, 307], [646, 364, 187, 193, 417], [834, 406, 260, 260, 562]] },
  evasion: { evasion: [[35, 23, 16, 16, 17], [113, 61, 38, 16, 59], [199, 114, 38, 73, 139], [306, 161, 80, 83, 182], [401, 161, 142, 139, 242], [535, 249, 156, 177, 330], [661, 364, 195, 198, 513], [918, 409, 260, 265, 513]] },
  ward: { ward: [[17, 9, 6, 6, 7], [17, 14, 10, 10, 13], [48, 23, 12, 17, 17], [66, 31, 21, 19, 27], [85, 45, 30, 28, 38], [109, 52, 35, 37, 45], [135, 64, 49, 39, 58], [184, 86, 53, 55, 72]] },
  'armour-evasion': {
    armour: [[33, 16, 11, 15, 16], [56, 16, 11, 15, 16], [109, 46, 33, 39, 52], [168, 72, 56, 59, 94], [223, 107, 70, 70, 94], [300, 131, 96, 83, 167], [414, 175, 114, 114, 167], [409, 175, 130, 136, 225]],
    evasion: [[33, 16, 11, 15, 16], [56, 16, 11, 15, 16], [109, 46, 33, 39, 52], [168, 72, 56, 59, 94], [223, 107, 70, 70, 94], [300, 131, 96, 83, 167], [414, 175, 114, 114, 167], [513, 251, 130, 136, 225]],
  },
  'armour-ward': {
    armour: [[33, 19, 17, 13, 22], [56, 19, 17, 13, 22], [109, 46, 41, 29, 73], [168, 69, 41, 58, 73], [232, 110, 72, 80, 135], [279, 131, 85, 94, 157], [350, 175, 112, 112, 197], [470, 241, 130, 136, 231]],
    ward: [[11, 6, 5, 4, 6], [15, 6, 5, 4, 6], [25, 11, 9, 7, 17], [37, 16, 9, 13, 17], [49, 23, 15, 17, 29], [58, 27, 18, 19, 33], [71, 36, 23, 23, 41], [81, 35, 27, 28, 47]],
  },
  'evasion-ward': {
    evasion: [[33, 16, 13, 15, 16], [62, 34, 13, 15, 16], [115, 54, 35, 35, 63], [168, 83, 35, 54, 68], [235, 112, 71, 67, 153], [284, 131, 96, 90, 153], [350, 171, 114, 108, 225], [459, 223, 130, 199, 260]],
    ward: [[11, 5, 4, 5, 5], [16, 9, 4, 5, 5], [27, 13, 8, 8, 15], [37, 18, 8, 12, 15], [49, 24, 15, 14, 32], [59, 27, 20, 19, 32], [72, 35, 23, 22, 46], [100, 40, 27, 20, 53]],
  },
};
export const SHIELD_BLOCK = 0.25; // IW3: 22-29% by base, mostly 24-26%

// ---------- Test gear presets. GAP: stands in for real items and affixes ----------
export type GearQuality = 'poor' | 'normal' | 'good';
export const GEAR_QUALITY: Record<GearQuality, number> = { poor: 0.3, normal: 1, good: 1.7 };
/** What "normal" affixes add in total, by floor. Poor and good scale these. */
export const GEAR_AFFIXES = {
  weaponPhysical: line([[1, 0], [10, 0.25], [20, 0.4], [30, 0.5], [50, 0.9], [70, 1.2]]),
  accuracy: line([[1, 0], [10, 60], [20, 100], [30, 130], [50, 250], [70, 400]]),
  attackSpeed: line([[1, 0], [10, 0.06], [20, 0.09], [30, 0.12], [50, 0.19], [70, 0.23]]),
  defences: line([[1, 0], [10, 0.15], [20, 0.25], [30, 0.3], [50, 0.45], [70, 0.6]]),
  life: line([[1, 0], [10, 55], [20, 210], [30, 500], [50, 750], [70, 950]]),
  mana: line([[1, 0], [10, 15], [20, 25], [30, 34], [50, 45], [70, 60]]),
  resistance: line([[1, 0], [10, 0.1], [20, 0.25], [30, 0.4], [50, 0.8], [70, 1.1]]),
  lifeRegen: line([[1, 0], [10, 3], [20, 7], [30, 10], [50, 25], [70, 50]]),
  strength: line([[1, 0], [10, 5], [20, 10], [30, 20], [50, 60], [70, 90]]),
  stunRecovery: line([[1, 0], [10, 0.12], [20, 0.15], [30, 0.18], [50, 0.22], [70, 0.25]]),
};

// ---------- Flasks (gear.md) ----------
export const FLASK = {
  charges: 24,
  perUse: 8,
  /** 70% of expected life. */
  life: (itemLevel: number) => 0.7 * expectedLife(itemLevel),
  /** 70% of an Adept's base mana: 40 + 6 per level + 0.5 per Intelligence. */
  mana: (itemLevel: number) => 0.7 * (40 + 6 * (itemLevel - 1) + 16),
  chargesPerKill: { normal: 1, rare: 3, elite: 6, boss: 11 }, // PC1
  /** GAP: how many flasks a test character carries. */
  carried: (floor: number) => (floor < 5 ? { life: 1, mana: 1 } : floor < 10 ? { life: 2, mana: 1 } : { life: 3, mana: 2 }),
};

// ---------- Enemies (combat.md; past floor 30: 0.3/numbers-and-screens.md, placeholders) ----------
/** Life grows 8% per floor from floor 30 (EN7 a), up to floor 70. */
const deeper = (upTo30: Curve): Curve => (floor) => upTo30(floor) * 1.08 ** (Math.min(70, Math.max(30, floor)) - 30) * bottom(floor);
/** From floor 70 life and armour grow 3% per floor (CL2 a). */
const bottom = (floor: number) => 1.03 ** Math.max(0, floor - 70);
const early = (upTo30: Curve, after: Curve): Curve => (x) => (x <= 30 ? upTo30(x) : after(x));
const ARMOUR = early(line([[1, 0], [10, 28], [20, 230], [30, 1160]]), steps([[30, 1160], [40, 3600], [50, 10600], [60, 29900], [70, 82800]]));
const BOSS_ARMOUR = early(line([[1, 0], [10, 88], [20, 490], [30, 2090]]), steps([[30, 2090], [40, 5970], [50, 16600], [60, 45600], [70, 124000]]));
export type EnemyRank = 'normal' | 'rare' | 'elite' | 'boss';
export const ENEMY = {
  life: {
    normal: deeper(steps([[1, 12], [10, 70], [20, 260], [30, 800]])),
    rare: deeper(steps([[1, 32], [10, 200], [20, 740], [30, 2300]])),
    elite: deeper(steps([[1, 78], [10, 460], [20, 1750], [30, 5300]])),
    boss: deeper(steps([[1, 120], [10, 2480], [20, 9380], [30, 28600]])),
  } as Record<EnemyRank, (floor: number) => number>, // BF1
  /** Share of your expected life per hit, before your defences (EN3; normal, rare and elite raised by ED1 a). */
  damage: { normal: 0.05, rare: 0.09, elite: 0.18, boss: 0.15 } as Record<EnemyRank, number>,
  bossBigHit: 0.35,
  /** The boss's big hit comes every 4th action, announced one action ahead (EB4 a). */
  bossBigHitEvery: 4,
  damageSpread: 0.2, // FR2
  levelsAbove: { normal: 0, rare: 0, elite: 2, boss: 3 } as Record<EnemyRank, number>,
  armour: (level: number) => ARMOUR(level) * bottom(level),
  bossArmour: (floor: number) => BOSS_ARMOUR(floor) * bottom(floor),
  accuracy: line([[1, 14], [10, 23], [20, 37], [30, 59], [50, 140], [70, 314], [100, 900]]), // WE4
  evasion: line([[1, 34], [10, 130], [20, 280], [30, 500], [50, 1210], [70, 2540], [100, 5000]]), // WE3
  resistance: (level: number) => Math.min(0.4, (0.4 * (level - 1)) / 69), // EN4
  bossResistance: 0.1,
  bossSignature: 0.25,
  /** The boss bonus grows from 0 at floor 1 to full at floor 10 (BF2). */
  bossBonusShare: (floor: number) => Math.min(1, (floor - 1) / 9),
  /** Enemies crit 5% of the time for 150% (FR2 a). */
  crit: 0.05,
  packSize: (floor: number) => Math.min(5, 3 + Math.floor((floor - 1) / 8)), // ST7
  packs: (floor: number) => (floor < 10 ? 2 : 3),
};

/** The build test's suggestions (BT1-BT3), kept for the playtest switch. */
export const BUILD_TEST = {
  bossLife: line([[1, 2], [10, 1.7], [20, 1.7], [30, 1.5]]),
  life: { normal: 2, rare: 1.5, elite: 1.5 },
  packDamage: 1, // was 2: normal and rare enemies now hit harder than that by default (ED1 a)
};

// ---------- Vanguard skills (skills.md) ----------
export const SKILL = {
  smite: { share: attack(geo(2.63, 8.31)), zeal: 0.06, zealMax: 5 },
  crushingBlow: { share: attack(geo(2.98, 8.13)), speed: 0.85, double: lin(0.2, 0.39), mana: 1.1 },
  shieldBash: { min: attack(geo(4, 300)), max: attack(geo(6, 450)), per15Min: attack(lin(3, 8)), per15Max: attack(lin(5, 12)), devotion: 0.5, stun: lin(0.2, 0.4), area2At: 9 },
  infernalBlow: { share: attack(geo(3.19, 10.08)), time: 120, explosion: 0.25 },
  iceCrash: { share: attack(geo(2.47, 7.8)), time: 130, chill: lin(0.5, 0.8), mana: 1.3, falloff: [1, 0.85, 0.7] },
  cleave: { area2At: 7 },
  exsanguinate: { life: spell(geo(5, 150)), hit: past20(geo(1.12, 7.48), 1), debuff: past20(geo(1.43, 9.52), 1), turns: 3, stacks: 3, crit: 0.06 },
  rageVortex: { share: 0.6, perRage: 0.1, maxRage: 10 },
  totem: { life: 0.6, damageTaken: 0.2, resistance: 0.4, umbra: 0.2, turns: 8 },
  shockWave: { share: 0.5, every: 200, knockback: 0.6 },
  devouring: { heal: onward(steps([[1, 30], [5, 61], [9, 102], [10, 115], [20, 299]])) },
  steelskin: { absorb: onward(steps([[1, 54], [5, 145], [9, 376], [10, 464], [15, 1152], [20, 2209]])), share: 0.7, cooldown: 6 },
  determination: { armour: lin(0.4, 0.49) },
  vitality: { regen: onward(steps([[1, 10], [5, 23], [9, 47], [10, 56], [15, 121], [20, 193]])), reserve: geo(28, 233) },
  enduringCry: { armour: lin(0.2, 0.4), regen: lin(0.02, 0.04), cooldown: 8 },
  ancestralCry: { resistance: lin(0.1, 0.2), cooldown: 8 },
  battlecry: { turns: 2, perRank: { normal: 1, rare: 2, elite: 2, boss: 3 } as Record<EnemyRank, number> },
  berserk: { turns: lin(4, 8) },
  meatHook: { min: attack(geo(2, 150)), max: attack(geo(3, 225)), time: 50 },
  crushingFist: { share: attack(geo(10, 20)), time: 140, cooldown: 4, window: 2, area2At: 9 },
  anger: { min: geo(7, 109), max: geo(10, 155) },
  moltenShell: { armour: geo(115, 850), pool: 0.1, share: 0.75, explosion: geo(1, 30), cooldown: 6 },
  holyFlameTotem: { share: 0.35, converted: 0.5, crit: 0.06, mana: geo(10, 40) },
  ancestralWarchief: { share: attack(geo(0.57, 1.8)), speed: 0.9, melee: lin(0.08, 0.18), mana: geo(14, 26) },
  fireball: { burn: 0.25, crit: 0.05 },
  /** Each jump deals 25% less, and it stops below 10% of the first hit. */
  chainLightning: { share: 0.9, jump: 0.75, until: 0.1, shock: 0.25, crit: 0.06, mana: geo(7, 29) },
  clarity: { mana: onward(line([[1, 3], [5, 10.5], [10, 19], [15, 26.5], [20, 33]])), reserve: onward(line([[1, 34], [5, 89], [10, 154], [15, 214], [20, 279]])) },
  auraReserve: 0.5,
  buffMana: 2,
};
/** Attribute points a skill level asks for (AD2 a): Path of Exile's table for gems. */
export const skillNeed = line([[1, 0], [5, 31], [10, 75], [15, 117], [20, 155]]);
/** The character level a scroll asks for at its level: Path of Exile's table (SB5 a). Below it, it works at the highest level you meet. */
export const scrollNeed = line([[1, 1], [3, 4], [5, 11], [7, 20], [9, 28], [12, 40], [15, 52], [17, 60], [20, 70], [21, 72]]);
/** From White Heat or its support: cast speed, mana regeneration and how long. */
export const ARCANE_SURGE = { castSpeed: 0.2, manaRegen: 0.3, turns: 4 };
export const RAGE = { max: 20, perPoint: 0.01, turnsWithoutAttack: 2 };

// ---------- Supports (skills.md) ----------
export const SUPPORT = {
  chanceToBleed: { chance: 0.25, damage: lin(0.1, 0.29) },
  addedFire: { share: lin(0.25, 0.39) },
  ruthless: { every: 3, damage: lin(0.7, 0.89) },
  lifeGainOnHit: { life: geo(6, 44), maxEnemies: 5 },
  meleeSplash: { share: lin(0.4, 0.6) },
  flamewood: { share: lin(0.8, 1.37) },
  bloodMagic: { cost: lin(2, 1.2) },
  bloodlust: { damage: lin(0.35, 0.49) },
  cruelty: { hit: lin(0.15, 0.25), dot: lin(0.15, 0.2) },
  primalAttacks: { damage: lin(0.2, 0.34) },
  spellTotem: { less: lin(0.55, 0.5), slower: 0.4 },
  arcaneSurge: { after: geo(15, 60), damage: lin(0.14, 0.35) },
  increasedCrit: { base: 0.02, chance: lin(0.6, 1.17) },
  increasedCritDamage: { damage: lin(1, 1.38) },
  archmage: { share: lin(0.01, 0.35), cost: 0.05 },
  multipleTotems: { totems: 2, less: lin(0.4, 0.21) },
};
