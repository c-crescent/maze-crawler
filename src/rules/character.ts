import { CHARACTER, DEFENCE_ITEM_LEVELS, DEFENCES, FLASK, GEAR_AFFIXES, GEAR_QUALITY, RULES, SHIELD_BLOCK, WEAPONS, WEAPON_DAMAGE, type WeaponType } from '../data/numbers';
import { PASSIVE_IDS, passive, totalMods, type Mod, type PassiveId } from '../data/passives';
import type { UniqueId } from '../data/uniques';
import type { Setup } from '../data/builds';
import type { Attributes, StatKey } from '../data/items';
import { line } from '../data/curves';
import { skillInfo, type SkillId, type Tag } from '../data/skills';
import { activeGear, baseOf, defencesOf, GEAR_SLOTS, hasUnique, statsOf, type Equipment, type Flask, type Item } from './items';

export type DamageType = 'physical' | 'primal' | 'umbra' | 'devotion' | 'machina';
export type SubTag = 'fire' | 'cold' | 'lightning';
export interface Added { type: DamageType; tag?: SubTag; min: number; max: number }
export interface Weapon {
  type: WeaponType; min: number; max: number; speed: number; crit: number;
  /** The weapon's own affixes: they count for this weapon's hits only. */
  added: Added[]; accuracy: number; critDamage: number; lifeOnHit: number; leech: number; bleed: number; stun: number;
}

/** What your gear gives, whether it comes from real items or a test preset. */
export interface Gear {
  weapons: Weapon[]; shield: boolean;
  armour: number; evasion: number; ward: number; shieldDefence: number;
  incArmour: number; incEvasion: number; incWard: number;
  strength: number; dexterity: number; intelligence: number; life: number; mana: number; accuracy: number;
  attackSpeed: number; critChance: number; critDamage: number; spellDamage: number; castSpeed: number; typeDamage: Record<DamageType, number>;
  block: number; blockInc: number; spellBlock: number;
  resist: Record<DamageType, number>;
  regen: number; stunRecovery: number; manaRegen: number; flaskCharges: number; lifeOnKill: number; manaOnKill: number;
  added: Added[];
  /** Flat damage for spells, and crit chance for spells only. */
  spellAdded: Added[]; spellCrit: number;
  /** On top of the usual resistance caps. */
  capBonus: Record<DamageType, number>;
  /** Share of physical hits taken off, next to armour. */
  physicalLess: number;
  /** Increased Primal damage with attacks. */
  primalAttack: number;
  skillLevels: SkillLevels;
  burnChance: number; chillChance: number; shockChance: number;
  dotMulti: number; burnMulti: number; bleedMulti: number; regenInc: number;
  /** Primal resistance from bonuses to Primal alone. */
  primalOnly: number;
  /** Your belt, in order. */
  flasks: Flask[];
  uniques: (id: UniqueId) => boolean;
}
/** Levels gear adds to your skills: to all of them, by damage type, and to spells by damage type. */
export interface SkillLevels { all: number; type: Partial<Record<DamageType, number>>; spell: Partial<Record<DamageType, number>> }
type AllMods = Record<Mod, number>;

/** Everything about your character that a fight needs, worked out once from the setup. */
export interface Stats {
  level: number; floor: number;
  maxLife: number; maxMana: number; maxWard: number;
  armour: number; evasion: number; accuracy: number;
  block: number; spellBlock: number; blockCap: number; hasShield: boolean; shieldDefence: number;
  resist: Record<DamageType, number>;
  strength: number; dexterity: number; intelligence: number; strengthDamage: number;
  lifeRegen: number; lifeRegenShare: number; regenInc: number; stunRecovery: number; manaRegenInc: number;
  weapons: Weapon[]; attackSpeedInc: number; critInc: number; critDamage: number; spellInc: number; castSpeedInc: number;
  /** Increased damage of one type, from gear. */
  typeInc: Record<DamageType, number>;
  added: Added[]; lifeOnKill: number; manaOnKill: number; chargeInc: number;
  spellAdded: Added[]; spellCritInc: number; burnChance: number; chillChance: number; shockChance: number;
  /** All add up, then multiply damage over time apart from "increased" bonuses. */
  dotMulti: number; burnMulti: number; bleedMulti: number;
  resistCap: Record<DamageType, number>; physicalLess: number; primalAttackInc: number; skillLevels: SkillLevels;
  mods: AllMods;
  has: (id: PassiveId) => boolean;
  unique: (id: UniqueId) => boolean;
  flasks: Flask[];
  /** What a flask's bonus builds on: defences before increases, and resistances before the cap. */
  base: { armour: number; armourInc: number; evasion: number; evasionInc: number; wardInc: number; resist: Record<DamageType, number> };
}

const ZERO = Object.fromEntries(PASSIVE_IDS.flatMap((id) => Object.keys(passive(id).per ?? {}).map((k) => [k, 0]))) as AllMods;
export const plainWeapon = (type: WeaponType, min: number, max: number): Weapon => ({
  type, min, max, speed: WEAPONS[type].speed, crit: WEAPONS[type].crit, added: [], accuracy: 0, critDamage: 0, lifeOnHit: 0, leech: 0, bleed: 0, stun: 0,
});
/** With no weapon you fight with your fists: weak, and they never crit (NU). */
const FISTS: Weapon = { ...plainWeapon('dao', 2, 4), speed: 100, crit: 0 };

function defence(setup: Setup, kind: 'armour' | 'evasion' | 'ward', pieces: number[]): number {
  const rows = DEFENCES[setup.defence][kind];
  if (!rows) return 0;
  return pieces.reduce((sum, p) => sum + line(rows.map((r, i) => [DEFENCE_ITEM_LEVELS[i]!, r[p]!] as const))(setup.floor), 0);
}

export function hands(setup: Setup): { dual: boolean; shield: boolean } {
  const one = WEAPONS[setup.weapon].hands === 1;
  const shield = one && setup.offhand === 'shield';
  return { shield, dual: one && !shield && setup.offhand !== 'none' };
}

/** The test screen's stand-in gear. */
function presetGear(setup: Setup): Gear {
  const { floor } = setup;
  const affix = (k: keyof typeof GEAR_AFFIXES) => GEAR_AFFIXES[k](floor) * GEAR_QUALITY[setup.gear];
  const { dual, shield } = hands(setup);
  const inc = 1 + affix('defences');
  const pieces = shield ? [0, 1, 2, 3, 4] : [0, 1, 2, 3];
  const weapon = (type: WeaponType) => {
    const d = WEAPON_DAMAGE[WEAPONS[type].hands];
    return plainWeapon(type, d.min(floor) * (1 + affix('weaponPhysical')), d.max(floor) * (1 + affix('weaponPhysical')));
  };
  const carried = FLASK.carried(floor);
  const res = affix('resistance');
  const flask = (kind: 'life' | 'mana') => (_: unknown, i: number): Flask => ({ id: `${kind}${i}`, flask: kind, level: floor, charges: FLASK.charges, rarity: 'common', affixes: [] });
  return {
    weapons: dual ? [weapon(setup.weapon), weapon(setup.offhand as WeaponType)] : [weapon(setup.weapon)], shield,
    armour: defence(setup, 'armour', pieces) * inc, evasion: defence(setup, 'evasion', pieces) * inc, ward: defence(setup, 'ward', pieces) * inc,
    shieldDefence: shield ? (defence(setup, 'armour', [4]) + defence(setup, 'evasion', [4])) * inc : 0,
    incArmour: 0, incEvasion: 0, incWard: 0, strength: affix('strength'), dexterity: 0, intelligence: 0, life: affix('life'), mana: affix('mana'), accuracy: affix('accuracy'),
    attackSpeed: affix('attackSpeed'), critChance: 0, critDamage: 0, spellDamage: 0, castSpeed: 0, typeDamage: { physical: 0, primal: 0, umbra: 0, devotion: 0, machina: 0 }, block: shield ? SHIELD_BLOCK : 0, blockInc: 0, spellBlock: 0,
    resist: { physical: 0, primal: res, umbra: res, devotion: res, machina: res },
    regen: affix('lifeRegen'), stunRecovery: affix('stunRecovery'), manaRegen: 0, flaskCharges: 0, lifeOnKill: 0, manaOnKill: 0, added: [],
    capBonus: { physical: 0, primal: 0, umbra: 0, devotion: 0, machina: 0 }, physicalLess: 0, primalAttack: 0, skillLevels: { all: 0, type: {}, spell: {} },
    spellAdded: [], spellCrit: 0, burnChance: 0, chillChance: 0, shockChance: 0, dotMulti: 0, burnMulti: 0, bleedMulti: 0, regenInc: 0, primalOnly: res, uniques: () => false,
    flasks: [...Array.from({ length: carried.life }, flask('life')), ...Array.from({ length: carried.mana }, flask('mana'))],
  };
}

function weaponFrom(item: Item): Weapon {
  const b = baseOf(item).weapon!;
  const s = statsOf(item);
  const inc = 1 + (s.wPhysInc ?? 0) / 100;
  const added: Added[] = [];
  if (s.wFireMax) added.push({ type: 'primal', tag: 'fire', min: s.wFireMin!, max: s.wFireMax });
  if (s.wColdMax) added.push({ type: 'primal', tag: 'cold', min: s.wColdMin!, max: s.wColdMax });
  if (s.wLightMax) added.push({ type: 'primal', tag: 'lightning', min: s.wLightMin!, max: s.wLightMax });
  if (s.wUmbraMax) added.push({ type: 'umbra', min: s.wUmbraMin!, max: s.wUmbraMax });
  return {
    type: b.type, min: (b.min + (s.wPhysMin ?? 0)) * inc, max: (b.max + (s.wPhysMax ?? 0)) * inc, speed: b.speed * (1 + (s.wSpeed ?? 0) / 100), crit: b.crit * (1 + (s.wCrit ?? 0) / 100),
    added, accuracy: s.wAccuracy ?? 0, critDamage: (s.wCritDamage ?? 0) / 100, lifeOnHit: s.wLifeOnHit ?? 0, leech: (s.wLeech ?? 0) / 100, bleed: (s.wBleed ?? 0) / 100, stun: (s.wStun ?? 0) / 100,
  };
}

/** Real items. Inactive ones give nothing. */
function itemGear(worn: Equipment, flasks: Flask[], own: Attributes): Gear {
  const { active, attributes } = activeGear(worn, own);
  const items = GEAR_SLOTS.flatMap((s) => active[s] ?? []);
  const all = items.map(statsOf);
  const sum = (k: StatKey) => all.reduce((a, s) => a + (s[k] ?? 0), 0);
  /** Halves carry negative affixes: these totals stop at zero. */
  const least0 = (k: StatKey) => Math.max(0, sum(k));
  const def = items.map(defencesOf);
  const total = (k: 'armour' | 'evasion' | 'ward') => def.reduce((a, d) => a + d[k], 0) + sum(k);
  const off = active.offhand;
  const shield = off && baseOf(off).kind === 'shield' ? off : undefined;
  const weapons = [active.weapon, off].filter((x): x is Item => !!x && baseOf(x).kind === 'weapon').map(weaponFrom);
  const added: Added[] = [];
  if (sum('physMax') > 0) added.push({ type: 'physical', min: least0('physMin'), max: sum('physMax') });
  for (const [tag, min, max] of [['fire', 'fireMin', 'fireMax'], ['cold', 'coldMin', 'coldMax'], ['lightning', 'lightMin', 'lightMax']] as const) if (sum(max) > 0) added.push({ type: 'primal', tag, min: least0(min), max: sum(max) });
  const spellAdded: Added[] = [];
  for (const [tag, min, max] of [['fire', 'spellFireMin', 'spellFireMax'], ['cold', 'spellColdMin', 'spellColdMax'], ['lightning', 'spellLightMin', 'spellLightMax']] as const) if (sum(max) > 0) spellAdded.push({ type: 'primal', tag, min: least0(min), max: sum(max) });
  const three = sum('resThree');
  const shieldParts = shield ? defencesOf(shield) : undefined;
  return {
    weapons: weapons.length ? weapons : [FISTS], shield: !!shield,
    armour: total('armour'), evasion: total('evasion'), ward: total('ward'), shieldDefence: shieldParts ? shieldParts.armour + shieldParts.evasion : 0,
    incArmour: sum('armourInc') / 100, incEvasion: sum('evasionInc') / 100, incWard: sum('wardInc') / 100,
    strength: attributes.strength - own.strength, dexterity: attributes.dexterity - own.dexterity, intelligence: attributes.intelligence - own.intelligence,
    life: sum('life'), mana: sum('mana'), accuracy: sum('accuracy'), attackSpeed: sum('attackSpeed') / 100, critChance: sum('critChance') / 100, critDamage: sum('critDamage') / 100,
    spellDamage: sum('spellDamage') / 100, castSpeed: sum('castSpeed') / 100,
    typeDamage: { physical: 0, primal: sum('primalDamage') / 100, umbra: sum('umbraDamage') / 100, devotion: sum('devotionDamage') / 100, machina: sum('machinaDamage') / 100 },
    block: (shield ? baseOf(shield).block! / 100 : 0) + sum('block') / 100, blockInc: sum('blockInc') / 100, spellBlock: sum('spellBlock') / 100,
    resist: { physical: 0, primal: (sum('resPrimal') + three) / 100, umbra: sum('resUmbra') / 100, devotion: (sum('resDevotion') + three) / 100, machina: (sum('resMachina') + three) / 100 },
    regen: least0('regen'), stunRecovery: sum('stunRecovery') / 100, manaRegen: Math.max(-1, sum('manaRegen') / 100), flaskCharges: sum('flaskCharges') / 100,
    lifeOnKill: least0('lifeOnKill'), manaOnKill: least0('manaOnKill'), added,
    capBonus: { physical: 0, primal: (sum('maxPrimal') + sum('maxAll')) / 100, umbra: (sum('maxUmbra') + sum('maxAll')) / 100, devotion: (sum('maxDevotion') + sum('maxAll')) / 100, machina: (sum('maxMachina') + sum('maxAll')) / 100 },
    physicalLess: sum('lessPhysical') / 100, primalAttack: sum('primalAttack') / 100,
    skillLevels: { all: sum('skillsAll'), type: { physical: sum('skillsPhysical'), primal: sum('skillsPrimal'), devotion: sum('skillsDevotion') }, spell: { physical: sum('spellsPhysical'), primal: sum('spellsPrimal') } },
    spellAdded, spellCrit: sum('spellCrit') / 100, burnChance: sum('burnChance') / 100, chillChance: sum('chillChance') / 100, shockChance: sum('shockChance') / 100,
    dotMulti: sum('dotMulti') / 100, burnMulti: sum('burnMulti') / 100, bleedMulti: sum('bleedMulti') / 100, regenInc: sum('regenInc') / 100, primalOnly: sum('resPrimal') / 100,
    flasks, uniques: (id) => hasUnique([...items, ...flasks], id),
  };
}

/** Levels your gear adds to one skill. They can pass 20, and need no attributes. */
export function extraLevels({ skillLevels: x }: Stats, id: SkillId): number {
  const { tags } = skillInfo(id);
  const of = (by: Partial<Record<DamageType, number>>) => Math.max(0, ...(Object.entries(by) as [DamageType, number][]).filter(([type]) => tags.includes(type as Tag)).map(([, n]) => n));
  return x.all + of(x.type) + (tags.includes('spell') ? of(x.spell) : 0);
}

/** Your attributes from class and passives, before gear. */
export function ownAttributes(passives: Setup['passives']): Attributes {
  const m = totalMods(passives);
  const a = CHARACTER.attributes;
  return { strength: a.strength + (m.strength ?? 0), dexterity: a.dexterity + (m.dexterity ?? 0), intelligence: a.intelligence + (m.intelligence ?? 0) };
}

export function makeStats(setup: Setup): Stats {
  const { floor, level } = setup;
  const mods: AllMods = { ...ZERO, ...totalMods(setup.passives) };
  const has = (id: PassiveId) => (setup.passives[id] ?? 0) > 0;
  const own = ownAttributes(setup.passives);
  const gear = setup.worn ? itemGear(setup.worn, setup.flasks ?? [], own) : presetGear(setup);
  const { shield } = gear;
  const dual = gear.weapons.length > 1;

  const strength = own.strength + gear.strength;
  const dexterity = own.dexterity + gear.dexterity;
  const intelligence = own.intelligence + gear.intelligence;
  const life = CHARACTER.baseLife + CHARACTER.lifePerLevel * (level - 1) + strength * CHARACTER.perStrength.life + mods.flatLife + gear.life;
  const mana = CHARACTER.baseMana + CHARACTER.manaPerLevel * (level - 1) + intelligence * CHARACTER.perIntelligence.mana + mods.flatMana + gear.mana;

  const flatBlock = mods.block + gear.block + (dual ? RULES.dualWieldBlock : 0) + (shield && has('shieldbearer') ? 0.08 : 0) + (dual && has('twinGuard') ? 0.12 : 0) + (shield ? mods.shieldBlock : 0) + (dual ? mods.parry : 0);
  const blockCap = Math.min(RULES.blockCapLimit, RULES.blockCap + (has('twinGuard') ? 0.03 : 0));
  const double = has('ironWall') ? 2 : 1;
  const block = flatBlock * (1 + gear.blockInc + (shield && has('shieldbearer') ? 0.3 : 0)) * double;

  const beaten = setup.regionsBeaten ?? Math.floor((floor - 1) / 10);
  const penalty = CHARACTER.resistancePenaltyPerRegion * Math.min(6, beaten);
  const res = (type: DamageType, passive: number) => gear.resist[type] + mods.resAll + passive - penalty;
  /** Fireproof: bonuses to Primal alone also count for Devotion and Machina, at half value. */
  const shared = has('fireproof') ? (mods.resPrimal + gear.primalOnly) / 2 : 0;
  const cap = (type: DamageType) => Math.min(RULES.resistanceCapLimit, RULES.resistanceCap + gear.capBonus[type]);
  const resistCap = { physical: 0, primal: cap('primal'), umbra: cap('umbra'), devotion: cap('devotion'), machina: cap('machina') };
  const base: Stats['base'] = {
    armour: gear.armour, armourInc: mods.armour + gear.incArmour, evasion: Math.max(0, CHARACTER.baseEvasion + gear.evasion), evasionInc: dexterity * CHARACTER.perDexterity.evasion + gear.incEvasion + mods.evasion,
    wardInc: gear.incWard + intelligence * CHARACTER.perIntelligence.ward + mods.ward,
    resist: { physical: 0, primal: res('primal', mods.resPrimal), umbra: res('umbra', mods.resUmbra), devotion: res('devotion', mods.resDevotion + shared), machina: res('machina', mods.resMachina + shared) },
  };
  const accuracy = CHARACTER.accuracyPerLevel * level + dexterity * CHARACTER.perDexterity.accuracy + gear.accuracy;
  const maul = has('thunderMaul') && ['sceptre', 'hammer'].includes(gear.weapons[0]!.type);

  return {
    level, floor,
    maxLife: Math.max(1, Math.round(life * (1 + mods.incLife) * (has('bloodPact') ? 1.1 : 1))),
    maxMana: has('bloodPact') ? 0 : Math.max(0, Math.round(mana * (1 + mods.incMana + (has('deepWell') ? 0.3 : 0)))),
    maxWard: Math.max(0, Math.round(gear.ward * (1 + base.wardInc))),
    armour: base.armour * (1 + base.armourInc),
    evasion: base.evasion * (1 + base.evasionInc),
    accuracy: Math.max(0, accuracy) * (maul ? 2 : 1),
    block: Math.min(blockCap, block), spellBlock: Math.min(blockCap, (gear.spellBlock + mods.spellBlock) * double), blockCap,
    hasShield: shield, shieldDefence: gear.shieldDefence,
    resist: { physical: 0, primal: Math.min(resistCap.primal, base.resist.primal), umbra: Math.min(resistCap.umbra, base.resist.umbra), devotion: Math.min(resistCap.devotion, base.resist.devotion), machina: Math.min(resistCap.machina, base.resist.machina) },
    strength, dexterity, intelligence, strengthDamage: strength * CHARACTER.perStrength.meleePhysical,
    lifeRegen: gear.regen, lifeRegenShare: mods.lifeRegen, regenInc: gear.regenInc,
    stunRecovery: gear.stunRecovery + mods.stunRecovery, manaRegenInc: gear.manaRegen + mods.manaRegen,
    weapons: gear.weapons, attackSpeedInc: gear.attackSpeed, critInc: gear.critChance, critDamage: gear.critDamage, spellInc: gear.spellDamage, castSpeedInc: gear.castSpeed, typeInc: gear.typeDamage,
    added: gear.added, lifeOnKill: gear.lifeOnKill, manaOnKill: gear.manaOnKill, chargeInc: gear.flaskCharges,
    spellAdded: gear.spellAdded, spellCritInc: gear.spellCrit, burnChance: gear.burnChance, chillChance: gear.chillChance, shockChance: gear.shockChance,
    dotMulti: gear.dotMulti, burnMulti: gear.burnMulti, bleedMulti: gear.bleedMulti,
    resistCap, physicalLess: gear.physicalLess, primalAttackInc: gear.primalAttack, skillLevels: gear.skillLevels,
    mods, has, unique: gear.uniques, flasks: gear.flasks, base,
  };
}
