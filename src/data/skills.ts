import { attackMana, SKILL, SUPPORT, spellMana, WEAPONS, type WeaponType } from './numbers';
import type { Curve } from './curves';

export type Tag =
  | 'attack' | 'melee' | 'strike' | 'retaliate' | 'ranged' | 'spell' | 'aura' | 'guard' | 'buff' | 'battlecry' | 'totem'
  | 'summon' | 'area' | 'physical' | 'primal' | 'devotion' | 'fire' | 'cold' | 'stun' | 'duration';

export type MainSkillId =
  | 'cleave' | 'smite' | 'crushingBlow' | 'devouringTotem' | 'shieldBash' | 'exsanguinate' | 'infernalBlow' | 'rageVortex'
  | 'iceCrash' | 'shockWaveTotem';
export type SecondarySkillId =
  | 'steelskin' | 'determination' | 'enduringCry' | 'vitality' | 'berserk' | 'meatHook' | 'crushingFist' | 'anger'
  | 'ancestralCry' | 'moltenShell';
export type SkillId = MainSkillId | SecondarySkillId;

export interface SkillInfo {
  name: string;
  tier: number;
  tags: Tag[];
  text: string;
  icon: string;
  /** Mana cost before supports. Life-cost skills use 0. */
  mana: Curve;
  weapons?: WeaponType[];
  needsShield?: boolean;
  /** Free of time on the timeline. */
  instant?: boolean;
}

const strike: Tag[] = ['attack', 'melee', 'strike'];
const melee: Tag[] = ['attack', 'melee'];
const buffMana: Curve = (l) => SKILL.buffMana * spellMana(l);
const none: Curve = () => 0;

export const MAIN_SKILLS: Record<MainSkillId, SkillInfo> = {
  cleave: { name: 'Cleave', tier: 1, icon: 'cleave', tags: [...melee, 'area', 'physical'], mana: attackMana, text: 'Hits a whole pack; two lanes from skill level 7. Uses both weapons while dual wielding.' },
  smite: { name: 'Smite', tier: 1, icon: 'smite', tags: [...strike, 'devotion'], mana: attackMana, text: 'A Devotion strike. Each hit builds zeal: 6% more Devotion damage, up to 5 times.' },
  crushingBlow: { name: 'Crushing Blow', tier: 5, icon: 'hammer', tags: [...strike, 'physical'], weapons: ['sceptre', 'flail', 'hammer'], mana: (l) => attackMana(l) * SKILL.crushingBlow.mana, text: 'A slow, heavy strike with a chance to deal double damage.' },
  devouringTotem: { name: 'Devouring Totem', tier: 5, icon: 'totem', tags: ['spell', 'totem', 'summon'], mana: buffMana, text: 'Summons a totem that eats corpses and heals you.' },
  shieldBash: { name: 'Shield Bash', tier: 10, icon: 'shield', tags: [...melee, 'area', 'physical', 'devotion', 'stun'], needsShield: true, mana: attackMana, text: "Hits a pack using your shield's armour or evasion. Can stun." },
  exsanguinate: { name: 'Exsanguinate', tier: 10, icon: 'blood', tags: ['spell', 'area', 'physical', 'duration'], mana: none, text: 'Costs life. Hits two lanes and leaves a stacking debuff.' },
  infernalBlow: { name: 'Infernal Blow', tier: 20, icon: 'flame', tags: [...strike, 'area', 'primal'], mana: attackMana, text: 'A Primal strike. Enemies it kills explode, hurting all others.' },
  rageVortex: { name: 'Rage Vortex', tier: 20, icon: 'vortex', tags: ['spell', 'area', 'physical'], mana: spellMana, text: 'Spends half your rage. Stronger for each rage spent; two lanes at 10.' },
  iceCrash: { name: 'Ice Crash', tier: 35, icon: 'ice', tags: [...melee, 'area', 'primal', 'cold'], mana: (l) => attackMana(l) * SKILL.iceCrash.mana, text: 'A slow blow across all three lanes that chills. Weaker away from the target.' },
  shockWaveTotem: { name: 'Shock Wave Totem', tier: 35, icon: 'totem', tags: ['spell', 'totem', 'summon', 'area', 'physical'], mana: buffMana, text: 'Summons a totem that hits two lanes and knocks enemies back.' },
};

export const SECONDARY_SKILLS: Record<SecondarySkillId, SkillInfo> = {
  steelskin: { name: 'Steelskin', tier: 1, icon: 'skin', tags: ['spell', 'guard', 'buff'], instant: true, mana: buffMana, text: 'Absorbs 70% of each hit until it is used up.' },
  determination: { name: 'Determination', tier: 1, icon: 'aura', tags: ['spell', 'aura'], instant: true, mana: none, text: 'Aura: more armour. Reserves half your mana.' },
  enduringCry: { name: 'Enduring Cry', tier: 5, icon: 'cry', tags: ['spell', 'battlecry', 'buff', 'duration'], instant: true, mana: buffMana, text: 'More armour and life regeneration. Lasts longer with more enemies next to you.' },
  vitality: { name: 'Vitality', tier: 5, icon: 'aura', tags: ['spell', 'aura'], instant: true, mana: none, text: 'Aura: life each turn. Reserves a flat amount of mana.' },
  berserk: { name: 'Berserk', tier: 5, icon: 'rage', tags: ['spell', 'buff'], instant: true, mana: buffMana, text: 'While active, each attack that hits gives rage.' },
  meatHook: { name: 'Meat Hook', tier: 10, icon: 'hook', tags: ['attack', 'ranged', 'area', 'physical'], mana: attackMana, text: 'Pulls a ranged pack next to you. Takes half a turn.' },
  crushingFist: { name: 'Crushing Fist', tier: 10, icon: 'fist', tags: ['attack', 'melee', 'retaliate', 'area', 'physical'], mana: attackMana, text: "Usable for 2 turns after you block. Huge damage; can't miss." },
  anger: { name: 'Anger', tier: 20, icon: 'aura', tags: ['spell', 'aura', 'primal', 'fire'], instant: true, mana: none, text: 'Aura: adds fire damage to attacks and spells. Reserves half your mana.' },
  ancestralCry: { name: 'Ancestral Cry', tier: 20, icon: 'cry', tags: ['spell', 'battlecry', 'buff', 'duration'], instant: true, mana: buffMana, text: 'More resistances, and strikes hit one more enemy.' },
  moltenShell: { name: 'Molten Shell', tier: 35, icon: 'skin', tags: ['spell', 'guard', 'buff', 'area', 'primal'], instant: true, mana: buffMana, text: 'More armour and an absorb that explodes when used up.' },
};

export const skillInfo = (id: SkillId): SkillInfo =>
  (MAIN_SKILLS as Record<string, SkillInfo>)[id] ?? (SECONDARY_SKILLS as Record<string, SkillInfo>)[id]!;

export type SupportId =
  | 'chanceToBleed' | 'addedFire' | 'lifeGainOnHit' | 'ruthless' | 'meleeSplash' | 'flamewood' | 'bloodMagic' | 'bloodlust'
  | 'cruelty' | 'primalAttacks';
export interface SupportInfo { name: string; tier: number; mana: number; supports: Tag[]; excludes: Tag[]; text: (level: number) => string }
const pc = (x: number) => `${Math.round(x * 100)}%`;
export const SUPPORTS: Record<SupportId, SupportInfo> = {
  chanceToBleed: { name: 'Chance to Bleed', tier: 1, mana: 1.2, supports: ['attack'], excludes: [], text: (l) => `${pc(SUPPORT.chanceToBleed.chance)} chance to bleed, ${pc(SUPPORT.chanceToBleed.damage(l))} more bleed damage` },
  addedFire: { name: 'Added Fire', tier: 1, mana: 1.2, supports: ['attack'], excludes: [], text: (l) => `${pc(SUPPORT.addedFire.share(l))} of physical damage as extra fire` },
  lifeGainOnHit: { name: 'Life Gain on Hit', tier: 5, mana: 1.3, supports: ['attack'], excludes: [], text: (l) => `${Math.round(SUPPORT.lifeGainOnHit.life(l))} life per enemy hit, up to 5` },
  ruthless: { name: 'Ruthless', tier: 5, mana: 1.2, supports: ['melee'], excludes: [], text: (l) => `Every 3rd attack deals ${pc(SUPPORT.ruthless.damage(l))} more damage` },
  meleeSplash: { name: 'Melee Splash', tier: 10, mana: 1.2, supports: ['strike'], excludes: [], text: (l) => `The rest of the pack takes ${pc(SUPPORT.meleeSplash.share(l))} of the hit` },
  flamewood: { name: 'Flamewood', tier: 10, mana: 1.4, supports: ['totem'], excludes: [], text: (l) => `When the totem is hit, the attackers take ${pc(SUPPORT.flamewood.share(l))} of its life as fire` },
  bloodMagic: { name: 'Blood Magic', tier: 20, mana: 1, supports: ['attack', 'spell'], excludes: [], text: (l) => `Costs ${pc(SUPPORT.bloodMagic.cost(l))} of the mana cost as life` },
  bloodlust: { name: 'Bloodlust', tier: 20, mana: 1.4, supports: ['attack'], excludes: [], text: (l) => `${pc(SUPPORT.bloodlust.damage(l))} more damage to bleeding enemies, but can't cause bleeding` },
  cruelty: { name: 'Cruelty', tier: 35, mana: 1.4, supports: ['attack', 'spell'], excludes: ['totem', 'summon'], text: (l) => `${pc(SUPPORT.cruelty.hit(l))} more hit damage, ${pc(SUPPORT.cruelty.dot(l))} more damage over time` },
  primalAttacks: { name: 'Primal Damage with Attacks', tier: 35, mana: 1.3, supports: ['attack'], excludes: [], text: (l) => `${pc(SUPPORT.primalAttacks.damage(l))} more Primal damage` },
};

export function supportFits(support: SupportId, skill: SkillId): boolean {
  const tags = skillInfo(skill).tags;
  const s = SUPPORTS[support];
  return s.supports.some((t) => tags.includes(t)) && !s.excludes.some((t) => tags.includes(t));
}

export const weaponsFor = (skill: SkillId): WeaponType[] => skillInfo(skill).weapons ?? (Object.keys(WEAPONS) as WeaponType[]);
