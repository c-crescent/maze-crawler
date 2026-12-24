/** The passive tree every class shares (docs/gdd/0.3/passive-tree.md) and the aspects' trees (character.md, flamewright.md). */
import type { GodId } from './enemies';
import { WEAPONS, type WeaponType } from './numbers';

export type ClassId = 'vanguard' | 'skirmisher' | 'adept';
export type BranchGroup = 'body' | 'attacks' | 'kinds' | 'types' | 'effects';
export const BRANCH_GROUPS: Record<BranchGroup, string> = { body: 'Body', attacks: 'Attacks', kinds: 'Skill kinds', types: 'Damage types', effects: 'Effects' };
interface BranchInfo {
  name: string; group: BranchGroup;
  /** Points you must have spent in the tree before it opens: Vanguard, Skirmisher, Adept. From level 50 it's always open. */
  opens: readonly [number, number, number];
}
const branch = (group: BranchGroup, name: string, ...opens: [number, number, number]): BranchInfo => ({ group, name, opens });
export const BRANCHES = {
  attributes: branch('body', 'Attributes', 0, 0, 0),
  life: branch('body', 'Life', 0, 0, 0),
  resistances: branch('body', 'Resistances', 0, 0, 0),
  mana: branch('body', 'Mana', 10, 10, 0),
  armour: branch('body', 'Armour', 0, 10, 25),
  evasion: branch('body', 'Evasion', 10, 0, 10),
  ward: branch('body', 'Ward', 10, 10, 0),
  block: branch('body', 'Block', 0, 10, 25),
  melee: branch('attacks', 'Melee', 0, 10, 25),
  ranged: branch('attacks', 'Ranged', 25, 0, 25),
  oneHanded: branch('attacks', 'One-handed', 0, 0, 10),
  twoHanded: branch('attacks', 'Two-handed', 0, 10, 10),
  dualWielding: branch('attacks', 'Dual Wielding', 10, 0, 25),
  crits: branch('attacks', 'Critical Hits', 10, 0, 10),
  spells: branch('kinds', 'Spells', 10, 25, 0),
  totems: branch('kinds', 'Totems', 0, 25, 10),
  summons: branch('kinds', 'Summons', 25, 25, 0),
  auras: branch('kinds', 'Auras', 10, 10, 0),
  battlecries: branch('kinds', 'Battlecries', 0, 25, 25),
  curses: branch('kinds', 'Curses', 25, 10, 0),
  traps: branch('kinds', 'Traps', 25, 0, 10),
  physical: branch('types', 'Physical', 0, 0, 25),
  primal: branch('types', 'Primal', 10, 10, 0),
  devotion: branch('types', 'Devotion', 0, 25, 10),
  machina: branch('types', 'Machina', 10, 25, 0),
  umbra: branch('types', 'Umbra', 25, 0, 10),
  bleed: branch('effects', 'Bleed', 0, 10, 25),
  burn: branch('effects', 'Burn', 10, 25, 0),
  poison: branch('effects', 'Poison', 25, 0, 10),
  chill: branch('effects', 'Chill', 25, 10, 0),
  shock: branch('effects', 'Shock', 25, 10, 0),
  stun: branch('effects', 'Stun', 0, 25, 10),
} satisfies Record<string, BranchInfo>;
export type Branch = keyof typeof BRANCHES;
export const BRANCH_IDS = Object.keys(BRANCHES) as Branch[];
/** From this level every branch is open (UC6 a). */
export const ALL_OPEN = 50;

/** What a passive changes. All values add up; "more" effects are handled by name in the rules. */
type PlainMod =
  | 'strength' | 'dexterity' | 'intelligence' | 'flatLife' | 'incLife' | 'lifeRegen' | 'lifesteal'
  | 'resAll' | 'resPrimal' | 'resUmbra' | 'resDevotion' | 'resMachina'
  | 'flatMana' | 'incMana' | 'manaRegen' | 'cheaper' | 'armour' | 'stunRecovery' | 'evasion' | 'ward' | 'wardRecharge' | 'block' | 'shieldBlock' | 'parry' | 'spellBlock'
  | 'meleePhysical' | 'meleeSpeed' | 'strikeDamage' | 'areaAttackDamage' | 'retaliateDamage' | 'retaliateCooldown'
  | 'oneHandDamage' | 'oneHandSpeed' | 'twoHandDamage' | 'twoHandSpeed' | 'dualDamage' | 'dualSpeed'
  | 'critChance' | 'critDamage' | 'attackCrit' | 'attackCritDamage' | 'spellCrit' | 'spellCritDamage'
  | 'spellDamage' | 'castSpeed' | 'areaSpellDamage' | 'guardCooldown'
  | 'totemDamage' | 'totemLife' | 'attackTotemSpeed' | 'spellTotemSpeed' | 'totemPlacement' | 'totemDuration'
  | 'auraEffect' | 'reserveLess' | 'cryCooldown' | 'cryEffect'
  | 'physicalDamage' | 'primalDamage' | 'primalSpeed' | 'fireDamage' | 'coldDamage' | 'lightningDamage' | 'devotionDamage' | 'zeal' | 'machinaDamage' | 'umbraDamage' | 'dread'
  | 'bleedChance' | 'bleedDamage' | 'bleedTurns' | 'burnChance' | 'burnDamage' | 'burnTurns' | 'chillChance' | 'chillEffect' | 'shockChance' | 'shockEffect' | 'stunChance';
export type Mod = PlainMod | `${WeaponType}${'Damage' | 'Speed' | 'Accuracy'}`;
export type Mods = Partial<Record<Mod, number>>;

export interface Sub { branch: Branch; name: string; at: 5 | 10 }
export interface RankNode { kind: 'rank'; branch: Branch; sub?: SubId; name: string; max: number; per: Mods; text: string }
export interface BigNode {
  kind: 'notable' | 'keystone' | 'aspect';
  /** Where it's shown. Aspect nodes have a god instead. */
  branch?: Branch; sub?: SubId; god?: GodId;
  name: string;
  /** Free points needed, by branch. */
  needs: Partial<Record<Branch, number>>;
  /** Any one of these opens it. */
  requires?: readonly string[];
  /** An aspect node you have to unlock first. */
  key?: boolean;
  per?: Mods;
  text: string;
}
export type PassiveNode = RankNode | BigNode;

const ONE_HANDED = ['dao', 'sceptre', 'flail', 'dagger'] as const;
const TWO_HANDED = ['sword', 'axe', 'hammer', 'spear', 'staff'] as const;
type Handed = (typeof ONE_HANDED)[number] | (typeof TWO_HANDED)[number];
const sub = (on: Branch, name: string, at: Sub['at'] = 5): Sub => ({ branch: on, name, at });
const PLURAL: Record<Handed, string> = { dao: 'Daos', sceptre: 'Sceptres', flail: 'Flails', dagger: 'Daggers', sword: 'Swords', axe: 'Axes', hammer: 'Hammers', spear: 'Spears', staff: 'Staves' };
const weaponSubs = (on: Branch, types: readonly Handed[]) => Object.fromEntries(types.map((t) => [t, sub(on, PLURAL[t])])) as Record<Handed, Sub>;
export const SUBS = {
  strength: sub('attributes', 'Strength'), dexterity: sub('attributes', 'Dexterity'), intelligence: sub('attributes', 'Intelligence'),
  regeneration: sub('life', 'Regeneration'), lifesteal: sub('life', 'Lifesteal'),
  resPrimal: sub('resistances', 'Primal'), resDevotion: sub('resistances', 'Devotion'), resMachina: sub('resistances', 'Machina'), resUmbra: sub('resistances', 'Umbra'),
  manaRegen: sub('mana', 'Regeneration'), cost: sub('mana', 'Skill Cost', 10),
  stunRecovery: sub('armour', 'Stun Recovery'), recharge: sub('ward', 'Recharge', 10),
  shields: sub('block', 'Shields'), spellBlock: sub('block', 'Spell Block', 10),
  strikes: sub('melee', 'Strikes'), areaAttacks: sub('melee', 'Area Attacks'), retaliate: sub('melee', 'Retaliate', 10),
  ...weaponSubs('oneHanded', ONE_HANDED), ...weaponSubs('twoHanded', TWO_HANDED),
  parrying: sub('dualWielding', 'Parrying'), attackCrits: sub('crits', 'Attack Crits'), spellCrits: sub('crits', 'Spell Crits'),
  areaSpells: sub('spells', 'Area Spells'), guards: sub('spells', 'Guards', 10),
  attackTotems: sub('totems', 'Attack Totems'), spellTotems: sub('totems', 'Spell Totems'), placement: sub('totems', 'Placement and duration', 10),
  reservation: sub('auras', 'Reservation', 10), cryCooldown: sub('battlecries', 'Cooldown'),
  fire: sub('primal', 'Fire'), cold: sub('primal', 'Cold'), lightning: sub('primal', 'Lightning'), zeal: sub('devotion', 'Zeal'), dread: sub('umbra', 'Dread'),
  bleedDuration: sub('bleed', 'Duration'), burnDuration: sub('burn', 'Duration'),
} satisfies Record<string, Sub>;
export type SubId = keyof typeof SUBS;
export const subInfo = (id: SubId): Sub => SUBS[id];

const rank = (on: Branch, name: string, per: Mods, text: string, max = 10): RankNode => ({ kind: 'rank', branch: on, name, max, per, text });
const inSub = (id: SubId, name: string, per: Mods, text: string, max = 10): RankNode => ({ kind: 'rank', branch: subInfo(id).branch, sub: id, name, max, per, text });
const notable = (on: Branch, name: string, text: string, per?: Mods, within?: SubId): BigNode => ({ kind: 'notable', branch: on, ...(within ? { sub: within } : {}), name, needs: { [on]: 10 }, text, ...(per ? { per } : {}) });
const keystone = (on: Branch, name: string, needs: BigNode['needs'], text: string): BigNode => ({ kind: 'keystone', branch: on, name, needs, text });
const aspect = (god: GodId, name: string, text: string, requires?: readonly string[], key = false): BigNode => ({ kind: 'aspect', god, name, needs: {}, text, ...(requires ? { requires } : {}), ...(key ? { key } : {}) });
type WeaponNodes = Record<`${Handed}${'Damage' | 'Speed' | 'Accuracy'}`, RankNode>;
const weaponNodes = Object.fromEntries([...ONE_HANDED, ...TWO_HANDED].flatMap((t) => {
  const many = PLURAL[t].toLowerCase();
  return [
    [`${t}Damage`, inSub(t, `${WEAPONS[t].name} damage`, { [`${t}Damage`]: 0.18 }, `18% increased damage with ${many}`)],
    [`${t}Speed`, inSub(t, `${WEAPONS[t].name} speed`, { [`${t}Speed`]: 0.04 }, `4% increased attack speed with ${many}`)],
    [`${t}Accuracy`, inSub(t, `${WEAPONS[t].name} accuracy`, { [`${t}Accuracy`]: 0.12 }, `12% increased accuracy with ${many}`)],
  ];
})) as WeaponNodes;

const TREE = {
  allAttributes: rank('attributes', 'All attributes', { strength: 4, dexterity: 4, intelligence: 4 }, '+4 to all attributes', 20),
  strength: inSub('strength', 'Strength', { strength: 10 }, '+10 Strength', 20),
  dexterity: inSub('dexterity', 'Dexterity', { dexterity: 10 }, '+10 Dexterity', 20),
  intelligence: inSub('intelligence', 'Intelligence', { intelligence: 10 }, '+10 Intelligence', 20),
  mighty: notable('attributes', 'Mighty', '+30 Strength', { strength: 30 }, 'strength'),
  nimble: notable('attributes', 'Nimble', '+30 Dexterity', { dexterity: 30 }, 'dexterity'),
  learned: notable('attributes', 'Learned', '+30 Intelligence', { intelligence: 30 }, 'intelligence'),
  bruteForce: keystone('attributes', 'Brute Force', { attributes: 10, primal: 5 }, 'Strength’s bonus damage applies to spells'),

  flatLife: rank('life', 'Life', { flatLife: 14 }, '+14 max life'),
  incLife: rank('life', 'Increased life', { incLife: 0.05 }, '5% increased max life'),
  lifeRegen: inSub('regeneration', 'Regeneration', { lifeRegen: 0.004 }, 'Regenerate 0.4% of max life per turn'),
  lifesteal: inSub('lifesteal', 'Lifesteal', { lifesteal: 0.005 }, '0.5% of attack damage as lifesteal'),
  hardy: notable('life', 'Hardy', 'Regenerate 2% of max life per turn, 15% increased max life', { incLife: 0.15, lifeRegen: 0.02 }),
  bloodPact: keystone('life', 'Blood Pact', { life: 10, melee: 5 }, 'No mana: skills and auras cost life. 10% more max life'),

  resAll: rank('resistances', 'All resistances', { resAll: 0.04 }, '+4% to all resistances'),
  resPrimal: inSub('resPrimal', 'Primal resistance', { resPrimal: 0.13 }, '+13% Primal resistance'),
  resDevotion: inSub('resDevotion', 'Devotion resistance', { resDevotion: 0.13 }, '+13% Devotion resistance'),
  resMachina: inSub('resMachina', 'Machina resistance', { resMachina: 0.13 }, '+13% Machina resistance'),
  resUmbra: inSub('resUmbra', 'Umbra resistance', { resUmbra: 0.06 }, '+6% Umbra resistance'),

  flatMana: rank('mana', 'Mana', { flatMana: 20 }, '+20 max mana'),
  incMana: rank('mana', 'Increased mana', { incMana: 0.08 }, '8% increased max mana'),
  manaRegen: inSub('manaRegen', 'Mana regeneration', { manaRegen: 0.15 }, '15% increased mana regeneration'),
  cheaper: inSub('cost', 'Skill cost', { cheaper: 0.06 }, '6% more casts for the same mana'),

  armour: rank('armour', 'Armour', { armour: 0.1 }, '10% increased armour'),
  stunRecovery: inSub('stunRecovery', 'Stun recovery', { stunRecovery: 0.15 }, '15% stun recovery'),
  evasion: rank('evasion', 'Evasion', { evasion: 0.12 }, '12% increased evasion'),
  ward: rank('ward', 'Ward', { ward: 0.06 }, '6% increased ward'),
  wardRecharge: inSub('recharge', 'Recharge', { wardRecharge: 0.15 }, 'Ward recharges 15% faster'),
  block: rank('block', 'Block chance', { block: 0.03 }, '+3% attack block chance'),
  shieldBlock: inSub('shields', 'Shield block', { shieldBlock: 0.04 }, 'With a shield: +4% attack block chance'),
  spellBlock: inSub('spellBlock', 'Spell block', { spellBlock: 0.04 }, '+4% spell block chance'),
  shieldbearer: notable('block', 'Shieldbearer', 'With a shield: 30% increased block chance, +8% block chance, 30% increased damage', undefined, 'shields'),
  ironWall: keystone('block', 'Iron Wall', { block: 15 }, 'Block chance is doubled, but blocked hits deal half damage'),

  meleeDamage: rank('melee', 'Physical damage', { meleePhysical: 0.11 }, '11% increased melee physical damage'),
  meleeSpeed: rank('melee', 'Attack speed', { meleeSpeed: 0.04 }, '4% increased melee attack speed'),
  strikeDamage: inSub('strikes', 'Strike damage', { strikeDamage: 0.16 }, '16% increased damage with strikes'),
  areaAttackDamage: inSub('areaAttacks', 'Area attack damage', { areaAttackDamage: 0.14 }, '14% increased damage with area attacks'),
  retaliateDamage: inSub('retaliate', 'Retaliate damage', { retaliateDamage: 0.16 }, '16% increased damage with retaliate skills'),
  retaliateCooldown: inSub('retaliate', 'Retaliate cooldown', { retaliateCooldown: 0.15 }, '15% faster cooldown of retaliate skills'),
  bloodthirst: notable('melee', 'Bloodthirst', '3% of physical attack damage as lifesteal, 30% increased damage while lifestealing, lifesteal cap 15%'),
  trueAim: keystone('melee', 'True Aim', { melee: 10, twoHanded: 5 }, 'Your hits can’t miss. You can’t crit'),

  oneHandDamage: rank('oneHanded', 'Damage', { oneHandDamage: 0.15 }, '15% increased damage with one-handed weapons'),
  oneHandSpeed: rank('oneHanded', 'Attack speed', { oneHandSpeed: 0.04 }, '4% increased attack speed with one-handed weapons'),
  twoHandDamage: rank('twoHanded', 'Damage', { twoHandDamage: 0.13 }, '13% increased damage with two-handed weapons'),
  twoHandSpeed: rank('twoHanded', 'Attack speed', { twoHandSpeed: 0.04 }, '4% increased attack speed with two-handed weapons'),
  ...weaponNodes,
  hewer: notable('twoHanded', 'Hewer', 'Axes: 30% increased physical damage and 30% more damage over time', undefined, 'axe'),
  dualDamage: rank('dualWielding', 'Damage', { dualDamage: 0.12 }, '12% increased damage while dual wielding'),
  dualSpeed: rank('dualWielding', 'Attack speed', { dualSpeed: 0.04 }, '4% increased attack speed while dual wielding'),
  parry: inSub('parrying', 'Parry', { parry: 0.03 }, 'While dual wielding: +3% attack block chance'),
  twinGuard: notable('dualWielding', 'Twin Guard', 'While dual wielding: +12% block chance. +3% maximum block chance', undefined, 'parrying'),

  critChance: rank('crits', 'Crit chance', { critChance: 0.2 }, '20% increased crit chance'),
  critDamage: rank('crits', 'Crit damage', { critDamage: 0.12 }, '+12% crit damage'),
  attackCrit: inSub('attackCrits', 'Attack crit chance', { attackCrit: 0.25 }, '25% increased crit chance with attacks'),
  attackCritDamage: inSub('attackCrits', 'Attack crit damage', { attackCritDamage: 0.15 }, '+15% crit damage with attacks'),
  spellCrit: inSub('spellCrits', 'Spell crit chance', { spellCrit: 0.25 }, '25% increased crit chance with spells'),
  spellCritDamage: inSub('spellCrits', 'Spell crit damage', { spellCritDamage: 0.15 }, '+15% crit damage with spells'),

  spellDamage: rank('spells', 'Spell damage', { spellDamage: 0.1 }, '10% increased spell damage'),
  castSpeed: rank('spells', 'Cast speed', { castSpeed: 0.04 }, '4% increased cast speed'),
  areaSpellDamage: inSub('areaSpells', 'Area spell damage', { areaSpellDamage: 0.14 }, '14% increased damage with area spells'),
  guardCooldown: inSub('guards', 'Guard cooldown', { guardCooldown: 0.2 }, '20% faster cooldown of guards'),

  totemDamage: rank('totems', 'Totem damage', { totemDamage: 0.12 }, '12% increased totem damage'),
  totemLife: rank('totems', 'Totem life', { totemLife: 0.15 }, '15% increased totem life'),
  attackTotemSpeed: inSub('attackTotems', 'Attack totem speed', { attackTotemSpeed: 0.06 }, 'Attack totems: 6% increased attack speed'),
  spellTotemSpeed: inSub('spellTotems', 'Spell totem speed', { spellTotemSpeed: 0.05 }, 'Spell totems: 5% increased cast speed'),
  placement: inSub('placement', 'Placement and duration', { totemPlacement: 0.1, totemDuration: 0.1 }, 'Totems are placed 10% faster and last 10% longer'),
  ancestralHost: keystone('totems', 'Ancestral Host', { totems: 10, battlecries: 5 }, '+1 maximum totem. You can’t deal any damage'),
  auraEffect: rank('auras', 'Aura effect', { auraEffect: 0.06 }, '6% increased aura effect'),
  reservation: inSub('reservation', 'Reservation', { reserveLess: 0.08 }, 'Auras reserve mana 8% more efficiently'),
  cryEffect: rank('battlecries', 'Battlecry effect', { cryEffect: 0.1 }, '10% increased battlecry effect', 5),
  cryCooldown: inSub('cryCooldown', 'Cooldown recovery', { cryCooldown: 0.12 }, '12% faster battlecry cooldowns', 5),
  warChant: notable('battlecries', 'War Chant', '15% increased damage per battlecry effect on you'),

  physicalDamage: rank('physical', 'Physical damage', { physicalDamage: 0.1 }, '10% increased physical damage'),
  primalDamage: rank('primal', 'Primal damage', { primalDamage: 0.12 }, '12% increased Primal damage'),
  primalSpeed: rank('primal', 'Attack speed', { primalSpeed: 0.04 }, '4% increased attack speed with Primal skills'),
  fireDamage: inSub('fire', 'Fire damage', { fireDamage: 0.16 }, '16% increased fire damage'),
  coldDamage: inSub('cold', 'Cold damage', { coldDamage: 0.16 }, '16% increased cold damage'),
  lightningDamage: inSub('lightning', 'Lightning damage', { lightningDamage: 0.16 }, '16% increased lightning damage'),
  thunderMaul: notable('primal', 'Thunder Maul', 'Sceptres and hammers: 30% increased Primal damage, 100% increased accuracy'),
  devotionDamage: rank('devotion', 'Devotion damage', { devotionDamage: 0.12 }, '12% increased Devotion damage'),
  zeal: inSub('zeal', 'Zeal', { zeal: 0.1 }, 'Zeal is 10% stronger'),
  machinaDamage: rank('machina', 'Machina damage', { machinaDamage: 0.12 }, '12% increased Machina damage'),
  umbraDamage: rank('umbra', 'Umbra damage', { umbraDamage: 0.12 }, '12% increased Umbra damage'),
  dread: inSub('dread', 'Dread', { dread: 0.1 }, 'Dread you cause is 10% stronger'),

  bleedChance: rank('bleed', 'Bleed chance', { bleedChance: 0.15 }, '15% chance to bleed with physical attacks'),
  bleedDamage: rank('bleed', 'Bleed damage', { bleedDamage: 0.15 }, '15% increased bleed damage'),
  bleedTurns: inSub('bleedDuration', 'Bleed duration', { bleedTurns: 1 }, 'Bleeding lasts 1 turn longer', 3),
  burnChance: rank('burn', 'Burn chance', { burnChance: 0.15 }, '15% chance to burn with fire damage'),
  burnDamage: rank('burn', 'Burn damage', { burnDamage: 0.15 }, '15% increased burn damage'),
  burnTurns: inSub('burnDuration', 'Burn duration', { burnTurns: 1 }, 'Burning lasts 1 turn longer', 3),
  chillChance: rank('chill', 'Chill chance', { chillChance: 0.12 }, '12% chance to chill with cold damage'),
  chillEffect: rank('chill', 'Chill effect', { chillEffect: 0.1 }, 'Chill is 10% stronger', 5),
  shockChance: rank('shock', 'Shock chance', { shockChance: 0.12 }, '12% chance to shock with lightning damage'),
  shockEffect: rank('shock', 'Shock effect', { shockEffect: 0.1 }, 'Shock is 10% stronger'),
  stunChance: rank('stun', 'Stun chance', { stunChance: 0.1 }, '10% increased stun chance'),
};
const ASPECTS = {
  savageStrike: aspect('artio', 'Savage Strike', 'Strikes hit one more enemy'),
  bloodshotFocus: aspect('artio', 'Bloodshot Focus', '1% increased attack speed per rage'),
  lastOneStanding: aspect('artio', 'Last One Standing', '50% increased rage effect. Lose 0.1% of max life per rage each turn', ['bloodshotFocus']),
  oneAfterAnother: aspect('artio', 'One After Another', '40% more damage. 10% increased damage taken'),
  goreDrinker: aspect('artio', 'Gore Drinker', '3% of all damage as lifesteal, a quarter of it instant. Lifesteal cap 20%', ['oneAfterAnother']),
  makeshiftArmour: aspect('artio', 'Makeshift Armour', '1% less damage taken per 5% of missing life, up to 20%'),
  primalRoar: aspect('artio', 'Primal Roar', 'Battlecries last 2 turns longer'),

  secondIdol: aspect('tvashtar', 'Second Idol', '+1 maximum totem. Totems last 16 turns instead of 8, and placing one takes 50 time instead of 100'),
  whiteHeat: aspect('tvashtar', 'White Heat', 'When you or your totems hit with a spell, you gain Arcane Surge: 20% increased cast speed and 30% increased mana regeneration for 4 turns. It also gives 20% more spell damage'),
  ringOfIdols: aspect('tvashtar', 'Ring of Idols', 'For each active totem: 3% more damage, 0.5% of max mana per turn, and 1% of max life per turn for you and your totems', ['secondIdol', 'whiteHeat'], true),
  deepWell: aspect('tvashtar', 'Deep Well', '30% increased max mana. 10% of the damage you take comes from mana before life'),
  funeralPyre: aspect('tvashtar', 'Funeral Pyre', 'Enemies killed by you or your totems have a 10% chance to explode for 250% of their max life, as fire damage to their own pack'),
  fireproof: aspect('tvashtar', 'Fireproof', 'Bonuses to Primal resistance also count for Devotion and Machina at half value. You’re unaffected by burn'),
  meltingPoint: aspect('tvashtar', 'Melting Point', 'Increases to other damage types also apply to Primal. Enemies at distance 0 lose Primal resistance equal to half of yours above the cap', ['fireproof'], true),
};
export const PASSIVES = { ...TREE, ...ASPECTS } satisfies Record<string, PassiveNode>;
export type PassiveId = keyof typeof PASSIVES;
export const passive = (id: PassiveId): PassiveNode => PASSIVES[id];
export const PASSIVE_IDS = Object.keys(PASSIVES) as PassiveId[];
export type Allocation = Partial<Record<PassiveId, number>>;

export interface Aspect { name: string; god: string; type: 'primal' | 'machina'; image: string; words: string }
/** The aspects you can win so far, and what the shrine shows once you have (texts.md). */
export const ASPECT_INFO: Record<GodId, Aspect> = {
  artio: { name: 'Ravager', god: 'Artio', type: 'primal', image: 'A bear and a person, sharing one shadow.', words: 'You kept a gate in the hills. One winter something came through it, and you got angry. Nobody ever told you that you could stop.' },
  tvashtar: { name: 'Flamewright', god: 'Tvashtar', type: 'machina', image: 'Two hands, not a pair, holding one hammer.', words: 'You made idols of other people’s gods. One day you made one that answered. It asked who had made you, and you didn’t know.' },
};
export const GOD_IDS = Object.keys(ASPECT_INFO) as GodId[];
/** The other two shrines show only a name and a damage type for now (NC1 b). */
export const LATER_GODS = [{ god: 'Nanshe', type: 'devotion' }, { god: 'Chernobog', type: 'umbra' }] as const;

export const mainPoints = (level: number) => Math.max(0, level - 1);
export const ASPECT_LEVELS = [55, 60, 65, 70];
export const aspectPoints = (level: number) => ASPECT_LEVELS.filter((l) => level >= l).length;
/** Shrines and their trials open here. */
export const TRIAL_FROM = 50;

export function spent(alloc: Allocation): { main: number; aspect: number } {
  const out = { main: 0, aspect: 0 };
  for (const id of Object.keys(alloc) as PassiveId[]) out[passive(id).kind === 'aspect' ? 'aspect' : 'main'] += alloc[id] ?? 0;
  return out;
}
/** Points in a branch, sub-branches, notables and keystones included. */
export const branchPoints = (alloc: Allocation, on: Branch) => (Object.keys(alloc) as PassiveId[]).reduce((a, id) => a + (passive(id).branch === on ? alloc[id]! : 0), 0);
/** Points in the main branch only: they open its sub-branches (SB1 a). */
export const trunkPoints = (alloc: Allocation, on: Branch) =>
  (Object.keys(alloc) as PassiveId[]).reduce((a, id) => { const n = passive(id); return a + (n.kind === 'rank' && n.branch === on && !n.sub ? alloc[id]! : 0); }, 0);
/** Points in a branch's rank nodes, sub-branches included, that no notable or keystone has claimed (SB2 a). */
export function freePoints(alloc: Allocation, on: Branch): number {
  let free = 0;
  for (const id of Object.keys(alloc) as PassiveId[]) {
    const n = passive(id);
    const ranks = alloc[id]!;
    if (!ranks) continue;
    if (n.kind === 'rank') free += n.branch === on ? ranks : 0;
    else free -= n.needs[on] ?? 0;
  }
  return free;
}

const CLASS_IDS: ClassId[] = ['vanguard', 'skirmisher', 'adept'];
/** Points a class needs before a branch opens at this level. */
export const opensAt = (on: Branch, level: number, as: ClassId = 'vanguard') => (level >= ALL_OPEN ? 0 : BRANCHES[on].opens[CLASS_IDS.indexOf(as)]!);
/** Points spent in branches that open earlier than this one: only they can have opened it. */
function spentBefore(alloc: Allocation, need: number, level: number, as: ClassId) {
  return BRANCH_IDS.reduce((a, b) => a + (opensAt(b, level, as) < need ? branchPoints(alloc, b) : 0), 0);
}
/** Points still missing before a branch opens; 0 when it's open. */
export const branchShort = (alloc: Allocation, on: Branch, level: number, as: ClassId = 'vanguard') => {
  const need = opensAt(on, level, as);
  return need === 0 ? 0 : Math.max(0, need - spentBefore(alloc, need, level, as));
};
export const subShort = (alloc: Allocation, id: SubId) => Math.max(0, subInfo(id).at - trunkPoints(alloc, subInfo(id).branch));

export function problems(alloc: Allocation, level: number, as: ClassId = 'vanguard'): string[] {
  const out: string[] = [];
  const s = spent(alloc);
  if (s.main > mainPoints(level)) out.push(`${s.main - mainPoints(level)} passive points too many`);
  if (s.aspect > aspectPoints(level)) out.push(`${s.aspect - aspectPoints(level)} aspect points too many`);
  for (const b of BRANCH_IDS) {
    const f = freePoints(alloc, b);
    if (f < 0) out.push(`${BRANCHES[b].name} needs ${-f} more points for its notables and keystones`);
    const short = branchPoints(alloc, b) > 0 ? branchShort(alloc, b, level, as) : 0;
    if (short) out.push(`${BRANCHES[b].name} opens after ${short} more points`);
  }
  const ids = (Object.keys(alloc) as PassiveId[]).filter((id) => alloc[id]);
  for (const sub of new Set(ids.flatMap((id) => { const n = passive(id); return n.kind === 'rank' && n.sub ? [n.sub] : []; }))) {
    const short = subShort(alloc, sub);
    if (short) out.push(`${subInfo(sub).name} opens after ${short} more points in ${BRANCHES[subInfo(sub).branch].name}`);
  }
  for (const id of ids) {
    const n = passive(id);
    if (alloc[id]! > (n.kind === 'rank' ? n.max : 1)) out.push(`${n.name} has too many ranks`);
    if (n.kind !== 'rank' && n.requires && !n.requires.some((r) => alloc[r as PassiveId])) out.push(`${n.name} needs ${n.requires.map((r) => passive(r as PassiveId).name).join(' or ')}`);
  }
  return out;
}

export function canAdd(alloc: Allocation, id: PassiveId, level: number, as: ClassId = 'vanguard'): boolean {
  return problems({ ...alloc, [id]: (alloc[id] ?? 0) + 1 }, level, as).length === 0;
}
/** What taking back a point would break, or null when it's fine. */
export function removeProblem(alloc: Allocation, id: PassiveId, level: number, as: ClassId = 'vanguard'): string | null {
  if (!alloc[id]) return 'No points in it';
  const before = problems(alloc, level, as);
  const after = problems({ ...alloc, [id]: alloc[id]! - 1 }, level, as);
  return after.length > before.length ? after.find((p) => !before.includes(p)) ?? after[0]! : null;
}
export const canRemove = (alloc: Allocation, id: PassiveId, level: number, as: ClassId = 'vanguard') => removeProblem(alloc, id, level, as) === null;

export function totalMods(alloc: Allocation): Mods {
  const out: Mods = {};
  for (const id of Object.keys(alloc) as PassiveId[]) {
    const r = alloc[id] ?? 0;
    const per = passive(id).per;
    if (r && per) for (const k of Object.keys(per) as Mod[]) out[k] = (out[k] ?? 0) + per[k]! * r;
  }
  return out;
}
