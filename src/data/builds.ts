import type { Equipment, Flask } from '../rules/items';
import type { RegionId } from './enemies';
import type { ShrineId } from './events';
import { CHARACTER, expectedSkillLevel, type DefenceLine, type GearQuality, type WeaponType } from './numbers';
import { canAdd, mainPoints, type Allocation, type PassiveId } from './passives';
import { SUPPORTS, supportFits, type MainSkillId, type SecondarySkillId, type SkillId, type SupportId } from './skills';

export type FightType = 'normal' | 'rare' | 'elite' | 'boss';
export interface Slot<T extends SkillId> { skill: T; supports: SupportId[] }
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
  main: Slot<MainSkillId> | null;
  secondary: Slot<SecondarySkillId>[];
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
  regionsBeaten?: number;
  /** The Shrine bonus you carry into this fight. */
  shrine?: ShrineId;
}
export type BuildId = 'rage' | 'pure';
export const BUILDS: Record<BuildId, { name: string; text: string }> = {
  rage: { name: 'Rage', text: 'Two-handed axe. Builds rage with Berserk, for speed and damage.' },
  pure: { name: 'Pure damage', text: 'Two-handed hammer. Heavy strikes, more damage dealt and taken.' },
};

type Plan = [PassiveId, number][];
const PLANS: Record<BuildId, { main: Plan; ravager: PassiveId[] }> = {
  rage: {
    main: [['twoHandDamage', 5], ['incLife', 2], ['armour', 2], ['twoHandDamage', 5], ['hewer', 1], ['meleeSpeed', 4], ['meleeDamage', 6], ['bloodthirst', 1], ['incLife', 4], ['armour', 4]],
    ravager: ['bloodshotFocus', 'lastOneStanding', 'makeshiftArmour', 'savageStrike'],
  },
  pure: {
    main: [['twoHandDamage', 5], ['incLife', 2], ['armour', 2], ['twoHandDamage', 5], ['meleeDamage', 8], ['meleeSpeed', 2], ['bloodthirst', 1], ['incLife', 4], ['armour', 5]],
    ravager: ['oneAfterAnother', 'goreDrinker', 'savageStrike', 'makeshiftArmour'],
  },
};

export function allocate(build: BuildId, level: number): Allocation {
  const out: Allocation = {};
  let left = mainPoints(level);
  for (const [id, n] of PLANS[build].main) for (let i = 0; i < n && left > 0; i++, left--) out[id] = (out[id] ?? 0) + 1;
  for (const id of PLANS[build].ravager) if (canAdd(out, id, level)) out[id] = 1;
  return out;
}

export const supportSlots = (level: number) => CHARACTER.supportSlotLevels.filter((l) => level >= l).length;
const pick = (skill: SkillId, level: number, wanted: SupportId[]) =>
  wanted.filter((s) => SUPPORTS[s].tier <= level && supportFits(s, skill)).slice(0, supportSlots(level));

export function makeBuild(build: BuildId, floor: number, fight: FightType, gear: GearQuality, tuning: Tuning): Setup {
  const level = Math.min(CHARACTER.maxLevel, floor);
  const big = fight === 'boss' || fight === 'elite';
  let main: Slot<MainSkillId>;
  const secondary: Slot<SecondarySkillId>[] = [];
  const add = (skill: SecondarySkillId) => secondary.push({ skill, supports: [] });
  if (build === 'rage') {
    const skill: MainSkillId = big ? (level >= 20 ? 'infernalBlow' : 'smite') : 'cleave';
    main = { skill, supports: pick(skill, level, big ? ['addedFire', 'ruthless', 'lifeGainOnHit', 'chanceToBleed'] : ['addedFire', 'chanceToBleed', 'ruthless', 'lifeGainOnHit']) };
    if (level >= 5) add('berserk');
    if (level >= 20) add('anger');
    else add('steelskin');
  } else {
    const skill: MainSkillId = level >= 5 ? 'crushingBlow' : big ? 'smite' : 'cleave';
    main = { skill, supports: pick(skill, level, big ? ['addedFire', 'ruthless', 'chanceToBleed', 'lifeGainOnHit'] : ['addedFire', 'meleeSplash', 'ruthless', 'chanceToBleed']) };
    add('steelskin');
    if (level >= 5) add('determination');
  }
  return {
    floor, fight, start: 0, level, gear, tuning, main, secondary,
    skillLevel: Math.round(expectedSkillLevel(floor)),
    defence: 'armour',
    weapon: build === 'rage' ? 'axe' : 'hammer',
    offhand: 'none',
    passives: allocate(build, level),
  };
}
