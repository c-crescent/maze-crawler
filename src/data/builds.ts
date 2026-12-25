import type { Equipment, Flask } from '../rules/items';
import type { DeepBossId, GodId, InvaderId, RegionId } from './enemies';
import type { ShrineId } from './events';
import { line } from './curves';
import { CHARACTER, expectedSkillLevel, type DefenceLine, type GearQuality, type WeaponType } from './numbers';
import { ASPECT_LEVELS, canAdd, mainPoints, type Allocation, type PassiveId } from './passives';
import { SUPPORTS, supportFits, type SkillId, type SupportId } from './skills';

export type FightType = 'normal' | 'rare' | 'elite' | 'boss';
export type SupportLevels = Partial<Record<SupportId, number>>;
/** A skill in one of your three places. `levels`: of the supports on it, since two skills can carry different copies. */
export interface Slot { skill: SkillId; supports: SupportId[]; levels?: SupportLevels;
  /** Which of the three places it's in, for its key. */
  place?: number;
}
export interface Tuning { buildTest: boolean; life: number; damage: number }
export interface Setup {
  floor: number;
  fight: FightType;
  /** How far away melee enemies start: your choice (SD1). */
  start: 0 | 2;
  level: number;
  skillLevel: number;
  gear: GearQuality;
  defence: DefenceLine;
  weapon: WeaponType;
  offhand: 'none' | 'shield' | WeaponType;
  /** Your first place, then the other two. Any skill fits any of them. */
  main: Slot | null;
  secondary: Slot[];
  passives: Allocation;
  tuning: Tuning;
  // Only in the real game; the test screen leaves these out.
  worn?: Equipment;
  flasks?: Flask[];
  /** Levels of skills and supports. Anything missing uses skillLevel. */
  levels?: Partial<Record<SkillId | SupportId, number>>;
  /** Life you start the fight with. */
  life?: number;
  /** Auras you turned off. */
  aurasOff?: SkillId[];
  region?: RegionId;
  /** Which elite or boss waits here; -1 is the region's guardian. */
  foe?: number;
  /** The boss of a floor past 70. It wins over `foe`. */
  boss?: DeepBossId;
  regionsBeaten?: number;
  /** A god's trial, fought at the shrine instead of in the maze. */
  trial?: GodId;
  /** The heavenly group of an Invasion. */
  invader?: InvaderId;
  /** Rage you start with (The Long Grudge). */
  rage?: number;
  /** The Shrine bonus you carry into this fight. */
  shrine?: ShrineId;
}
export type BuildId = 'rage' | 'pure' | 'totems' | 'mana';
export const BUILDS: Record<BuildId, { name: string; text: string }> = {
  rage: { name: 'Rage', text: 'Two-handed axe. Builds rage with Berserk, for speed and damage.' },
  pure: { name: 'Pure damage', text: 'Two-handed hammer. Heavy strikes, more damage dealt and taken.' },
  totems: { name: 'Totems', text: 'Sceptre. Holy Flame Totems burn a lane each while you stay alive.' },
  mana: { name: 'Mana', text: 'Staff. Fireballs that grow with your max mana.' },
};

type Plan = [PassiveId, number][];
const PLANS: Record<BuildId, { main: Plan; god: GodId; aspect: PassiveId[] }> = {
  rage: {
    main: [['twoHandDamage', 5], ['incLife', 2], ['armour', 2], ['axeDamage', 5], ['hewer', 1], ['meleeSpeed', 4], ['meleeDamage', 6], ['bloodthirst', 1], ['incLife', 4], ['allAttributes', 5], ['strength', 5], ['mighty', 1],
      ['axeSpeed', 5], ['incLife', 4], ['hardy', 1], ['armour', 6], ['axeDamage', 5], ['twoHandSpeed', 5], ['twoHandDamage', 3], ['meleeSpeed', 6], ['resAll', 6], ['meleeDamage', 4], ['flatLife', 5], ['axeAccuracy', 5], ['critChance', 4]],
    god: 'artio', aspect: ['bloodshotFocus', 'lastOneStanding', 'makeshiftArmour', 'savageStrike'],
  },
  pure: {
    main: [['twoHandDamage', 5], ['incLife', 2], ['armour', 2], ['twoHandDamage', 5], ['meleeDamage', 8], ['meleeSpeed', 2], ['bloodthirst', 1], ['incLife', 4], ['allAttributes', 5], ['strength', 5], ['mighty', 1],
      ['hammerDamage', 10], ['incLife', 4], ['hardy', 1], ['armour', 8], ['hammerSpeed', 5], ['strikeDamage', 9], ['meleeSpeed', 8], ['resAll', 6], ['meleeDamage', 2], ['flatLife', 5]],
    god: 'artio', aspect: ['oneAfterAnother', 'goreDrinker', 'savageStrike', 'makeshiftArmour'],
  },
  totems: {
    main: [['totemDamage', 5], ['incLife', 2], ['spellTotemSpeed', 5], ['allAttributes', 5], ['spellDamage', 5], ['incLife', 3], ['castSpeed', 5], ['armour', 5], ['primalDamage', 5], ['fireDamage', 5], ['allAttributes', 3], ['incLife', 5], ['hardy', 1],
      ['totemDamage', 5], ['incMana', 5], ['fireDamage', 5], ['spellTotemSpeed', 5], ['castSpeed', 5], ['resAll', 6], ['spellDamage', 5], ['primalDamage', 5], ['totemLife', 4]],
    god: 'tvashtar', aspect: ['secondIdol', 'ringOfIdols', 'whiteHeat', 'fireproof'],
  },
  mana: {
    main: [['allAttributes', 5], ['intelligence', 5], ['spellDamage', 5], ['incLife', 5], ['incMana', 5], ['learned', 1], ['manaRegen', 3], ['castSpeed', 5], ['spellDamage', 5], ['incLife', 5], ['hardy', 1], ['primalDamage', 5], ['fireDamage', 5],
      ['flatMana', 5], ['incMana', 5], ['areaSpellDamage', 10], ['castSpeed', 5], ['resAll', 6], ['primalDamage', 5], ['critChance', 5], ['flatLife', 3]],
    god: 'tvashtar', aspect: ['whiteHeat', 'deepWell', 'funeralPyre', 'fireproof'],
  },
};
export const godOf = (build: BuildId) => PLANS[build].god;

/** Points in the shared tree, and in the aspect's once you have it. */
export function allocate(build: BuildId, level: number, blessed = level >= ASPECT_LEVELS[0]!): Allocation {
  const out: Allocation = {};
  let left = mainPoints(level);
  for (const [id, n] of PLANS[build].main) for (let i = 0; i < n && left > 0; i++, left--) out[id] = (out[id] ?? 0) + 1;
  if (blessed) for (const id of PLANS[build].aspect) if (canAdd(out, id, level)) out[id] = 1;
  return out;
}

/** Open support slots: up to 5 in your first place, up to 3 in the others (SB2 b). */
export const supportSlots = (level: number, place = 0) => Math.min(CHARACTER.supportSlotLevels.filter((l) => level >= l).length, place ? CHARACTER.otherSlots : Infinity);
const pick = (skill: SkillId, level: number, wanted: SupportId[]) =>
  wanted.filter((s) => SUPPORTS[s].tier <= level && supportFits(s, skill)).slice(0, supportSlots(level));

/** About the level you have on a floor, going straight down (CL1 a). */
export const levelAt = (floor: number) => Math.round(line([[1, 1], [70, 70], [80, 79], [90, 86], [100, 93]])(floor));
export function makeBuild(build: BuildId, floor: number, fight: FightType, gear: GearQuality, tuning: Tuning): Setup {
  const level = levelAt(floor);
  const big = fight === 'boss' || fight === 'elite';
  let main: Slot;
  const secondary: Slot[] = [];
  const add = (skill: SkillId) => secondary.push({ skill, supports: [] });
  if (build === 'rage') {
    const skill: SkillId = big ? (level >= 20 ? 'infernalBlow' : 'smite') : 'cleave';
    main = { skill, supports: pick(skill, level, big ? ['addedFire', 'ruthless', 'lifeGainOnHit', 'chanceToBleed'] : ['addedFire', 'chanceToBleed', 'ruthless', 'lifeGainOnHit']) };
    if (level >= 5) add('berserk');
    if (level >= 20) add('anger');
    else add('steelskin');
  } else if (build === 'totems') {
    const skill: SkillId = level >= 5 ? 'holyFlameTotem' : 'fireball';
    main = { skill, supports: pick(skill, level, skill === 'fireball' ? [] : ['addedFire', 'multipleTotems', 'increasedCrit', 'increasedCritDamage', 'flamewood']) };
    add('steelskin');
    if (level >= 5) add('clarity');
  } else if (build === 'mana') {
    main = { skill: 'fireball', supports: pick('fireball', level, ['archmage', 'arcaneSurge', 'increasedCrit', 'increasedCritDamage', 'cruelty']) };
    add('steelskin');
    if (level >= 5) add('clarity');
  } else {
    const skill: SkillId = level >= 5 ? 'crushingBlow' : big ? 'smite' : 'cleave';
    main = { skill, supports: pick(skill, level, big ? ['addedFire', 'ruthless', 'chanceToBleed', 'lifeGainOnHit'] : ['addedFire', 'meleeSplash', 'ruthless', 'chanceToBleed']) };
    add('steelskin');
    if (level >= 5) add('determination');
  }
  return {
    floor, fight, start: 0, level, gear, tuning, main, secondary,
    skillLevel: Math.round(expectedSkillLevel(floor)),
    defence: 'armour',
    weapon: ({ rage: 'axe', pure: 'hammer', totems: 'sceptre', mana: 'staff' } as const)[build],
    offhand: build === 'totems' ? 'shield' : 'none',
    passives: allocate(build, level),
  };
}
