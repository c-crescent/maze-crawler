export type Branch = 'attributes' | 'melee' | 'defences' | 'battlecry' | 'oneHanded' | 'twoHanded' | 'primal' | 'ravager';
export const BRANCHES: Record<Branch, string> = {
  attributes: 'Attributes', melee: 'Melee', defences: 'Defences', battlecry: 'Battlecry', oneHanded: 'One-handed', twoHanded: 'Two-handed', primal: 'Primal', ravager: 'Ravager',
};

/** What a passive changes. All values add up; "more" effects are handled by name in the rules. */
export interface Mods {
  strength: number; dexterity: number; intelligence: number;
  flatLife: number; incLife: number; armour: number; block: number; incBlock: number; blockCap: number;
  resAll: number; resPrimal: number; resUmbra: number; resDevotion: number; resMachina: number;
  meleePhysical: number; primalDamage: number; oneHandDamage: number; twoHandDamage: number;
  meleeCrit: number; oneHandCrit: number; twoHandCrit: number; primalCrit: number;
  meleeCritDamage: number; oneHandCritDamage: number; twoHandCritDamage: number; primalCritDamage: number;
  meleeSpeed: number; oneHandSpeed: number; twoHandSpeed: number; primalSpeed: number;
  cryCooldown: number; cryEffect: number;
}
export type Mod = keyof Mods;

export interface RankNode { kind: 'rank'; branch: Branch; name: string; max: number; per: Partial<Mods>; text: string }
export interface BigNode {
  kind: 'notable' | 'keystone' | 'ravager';
  branch: Branch;
  name: string;
  /** Free points needed, by branch. */
  needs: Partial<Record<Branch, number>>;
  requires?: string;
  per?: Partial<Mods>;
  text: string;
}
export type PassiveNode = RankNode | BigNode;

const rank = (branch: Branch, name: string, max: number, per: Partial<Mods>, text: string): RankNode => ({ kind: 'rank', branch, name, max, per, text });
const notable = (branch: Branch, name: string, text: string, per?: Partial<Mods>): BigNode => ({ kind: 'notable', branch, name, needs: { [branch]: 10 }, text, per });
const keystone = (branch: Branch, name: string, needs: BigNode['needs'], text: string): BigNode => ({ kind: 'keystone', branch, name, needs, text });
const ravager = (name: string, text: string, requires?: string): BigNode => ({ kind: 'ravager', branch: 'ravager', name, needs: {}, requires, text });

export const PASSIVES = {
  strength: rank('attributes', 'Strength', 20, { strength: 10 }, '+10 Strength'),
  dexterity: rank('attributes', 'Dexterity', 20, { dexterity: 10 }, '+10 Dexterity'),
  intelligence: rank('attributes', 'Intelligence', 20, { intelligence: 10 }, '+10 Intelligence'),
  allAttributes: rank('attributes', 'All attributes', 20, { strength: 4, dexterity: 4, intelligence: 4 }, '+4 to all attributes'),
  nimble: notable('attributes', 'Nimble', '+30 Dexterity', { dexterity: 30 }),
  mighty: notable('attributes', 'Mighty', '+30 Strength', { strength: 30 }),
  learned: notable('attributes', 'Learned', '+30 Intelligence', { intelligence: 30 }),

  meleeDamage: rank('melee', 'Physical damage', 10, { meleePhysical: 0.11 }, '11% increased melee physical damage'),
  meleeCrit: rank('melee', 'Crit chance', 10, { meleeCrit: 0.2 }, '20% increased melee crit chance'),
  meleeCritDamage: rank('melee', 'Crit damage', 10, { meleeCritDamage: 0.12 }, '+12% melee crit damage'),
  meleeSpeed: rank('melee', 'Attack speed', 10, { meleeSpeed: 0.04 }, '4% increased melee attack speed'),
  bloodthirst: notable('melee', 'Bloodthirst', '3% of physical attack damage as lifesteal, 30% increased damage while lifestealing, lifesteal cap 15%'),

  flatLife: rank('defences', 'Life', 10, { flatLife: 14 }, '+14 max life'),
  incLife: rank('defences', 'Increased life', 10, { incLife: 0.05 }, '5% increased max life'),
  resAll: rank('defences', 'All resistances', 10, { resAll: 0.04 }, '+4% all resistances'),
  resPrimal: rank('defences', 'Primal resistance', 10, { resPrimal: 0.13 }, '+13% Primal resistance'),
  resUmbra: rank('defences', 'Umbra resistance', 10, { resUmbra: 0.06 }, '+6% Umbra resistance'),
  resDevotion: rank('defences', 'Devotion resistance', 10, { resDevotion: 0.13 }, '+13% Devotion resistance'),
  resMachina: rank('defences', 'Machina resistance', 10, { resMachina: 0.13 }, '+13% Machina resistance'),
  armour: rank('defences', 'Armour', 10, { armour: 0.1 }, '10% increased armour'),
  block: rank('defences', 'Block chance', 10, { block: 0.03 }, '+3% attack block chance'),
  shieldbearer: notable('defences', 'Shieldbearer', 'With a shield: 30% increased block chance, +8% block chance, 30% increased damage'),
  hardy: notable('defences', 'Hardy', 'Regenerate 2% of max life per turn, 15% increased max life', { incLife: 0.15 }),

  cryCooldown: rank('battlecry', 'Cooldown recovery', 5, { cryCooldown: 0.12 }, '12% faster battlecry cooldowns'),
  cryEffect: rank('battlecry', 'Battlecry effect', 5, { cryEffect: 0.1 }, '10% increased battlecry effect'),
  warChant: notable('battlecry', 'War Chant', '15% increased damage per battlecry effect on you'),

  oneHandDamage: rank('oneHanded', 'Damage', 10, { oneHandDamage: 0.15 }, '15% increased damage with one-handed weapons'),
  oneHandCrit: rank('oneHanded', 'Crit chance', 10, { oneHandCrit: 0.2 }, '20% increased crit chance with one-handed weapons'),
  oneHandCritDamage: rank('oneHanded', 'Crit damage', 10, { oneHandCritDamage: 0.13 }, '+13% crit damage with one-handed weapons'),
  oneHandSpeed: rank('oneHanded', 'Attack speed', 10, { oneHandSpeed: 0.04 }, '4% increased attack speed with one-handed weapons'),
  twinGuard: notable('oneHanded', 'Twin Guard', 'While dual wielding: +12% block chance. +3% maximum block chance'),

  twoHandDamage: rank('twoHanded', 'Damage', 10, { twoHandDamage: 0.13 }, '13% increased damage with two-handed weapons'),
  twoHandCrit: rank('twoHanded', 'Crit chance', 10, { twoHandCrit: 0.2 }, '20% increased crit chance with two-handed weapons'),
  twoHandCritDamage: rank('twoHanded', 'Crit damage', 10, { twoHandCritDamage: 0.13 }, '+13% crit damage with two-handed weapons'),
  twoHandSpeed: rank('twoHanded', 'Attack speed', 10, { twoHandSpeed: 0.04 }, '4% increased attack speed with two-handed weapons'),
  hewer: notable('twoHanded', 'Hewer', 'Axes: 30% increased physical damage and 30% more damage over time'),

  primalDamage: rank('primal', 'Primal damage', 10, { primalDamage: 0.12 }, '12% increased Primal damage'),
  primalCrit: rank('primal', 'Crit chance', 10, { primalCrit: 0.2 }, '20% increased crit chance with Primal skills'),
  primalCritDamage: rank('primal', 'Crit damage', 10, { primalCritDamage: 0.12 }, '+12% crit damage with Primal skills'),
  primalSpeed: rank('primal', 'Attack speed', 10, { primalSpeed: 0.04 }, '4% increased attack speed with Primal skills'),
  thunderMaul: notable('primal', 'Thunder Maul', 'Sceptres and hammers: 30% increased Primal damage, 100% increased accuracy'),

  ancestralHost: keystone('battlecry', 'Ancestral Host', { battlecry: 10, defences: 5 }, '+1 maximum totem. You can’t deal any damage'),
  bloodPact: keystone('defences', 'Blood Pact', { defences: 10, melee: 5 }, 'No mana: skills and auras cost life. 10% more max life'),
  ironWall: keystone('defences', 'Iron Wall', { defences: 15 }, 'Block chance is doubled, but blocked hits deal half damage'),
  bruteForce: keystone('attributes', 'Brute Force', { attributes: 10, primal: 5 }, 'Strength’s bonus damage applies to spells'),
  trueAim: keystone('melee', 'True Aim', { melee: 10, twoHanded: 5 }, 'Your hits can’t miss. You can’t crit'),

  savageStrike: ravager('Savage Strike', 'Strikes hit one more enemy'),
  bloodshotFocus: ravager('Bloodshot Focus', '1% increased attack speed per rage'),
  lastOneStanding: ravager('Last One Standing', '50% increased rage effect. Lose 0.1% of max life per rage each turn', 'bloodshotFocus'),
  oneAfterAnother: ravager('One After Another', '40% more damage. 10% increased damage taken'),
  goreDrinker: ravager('Gore Drinker', '3% of all damage as lifesteal, a quarter of it instant. Lifesteal cap 20%', 'oneAfterAnother'),
  makeshiftArmour: ravager('Makeshift Armour', '1% less damage taken per 5% of missing life, up to 20%'),
  primalRoar: ravager('Primal Roar', 'Battlecries last 2 turns longer'),
} satisfies Record<string, PassiveNode>;

export type PassiveId = keyof typeof PASSIVES;
export const passive = (id: PassiveId): PassiveNode => PASSIVES[id];
export const PASSIVE_IDS = Object.keys(PASSIVES) as PassiveId[];
export type Allocation = Partial<Record<PassiveId, number>>;

export const mainPoints = (level: number) => Math.max(0, level - 1);
export const ravagerPoints = (level: number) => [20, 25, 30, 35].filter((l) => level >= l).length;

export function spent(alloc: Allocation): { main: number; ravager: number } {
  const out = { main: 0, ravager: 0 };
  for (const id of PASSIVE_IDS) out[passive(id).kind === 'ravager' ? 'ravager' : 'main'] += alloc[id] ?? 0;
  return out;
}

/** Points in a branch's rank nodes that no notable or keystone has claimed. */
export function freePoints(alloc: Allocation, branch: Branch): number {
  let free = 0;
  for (const id of PASSIVE_IDS) {
    const n = passive(id);
    const ranks = alloc[id] ?? 0;
    if (!ranks) continue;
    if (n.kind === 'rank') free += n.branch === branch ? ranks : 0;
    else free -= n.needs[branch] ?? 0;
  }
  return free;
}

export function problems(alloc: Allocation, level: number): string[] {
  const out: string[] = [];
  const s = spent(alloc);
  if (s.main > mainPoints(level)) out.push(`${s.main - mainPoints(level)} passive points too many`);
  if (s.ravager > ravagerPoints(level)) out.push(`${s.ravager - ravagerPoints(level)} Ravager points too many`);
  for (const b of Object.keys(BRANCHES) as Branch[]) {
    const f = freePoints(alloc, b);
    if (f < 0) out.push(`${BRANCHES[b]} needs ${-f} more points for its notables and keystones`);
  }
  for (const id of PASSIVE_IDS) {
    const n = passive(id);
    const r = alloc[id] ?? 0;
    if (r > (n.kind === 'rank' ? n.max : 1)) out.push(`${n.name} has too many ranks`);
    if (r && n.kind !== 'rank' && n.requires && !alloc[n.requires as PassiveId]) out.push(`${n.name} needs ${passive(n.requires as PassiveId).name}`);
  }
  return out;
}

export function canAdd(alloc: Allocation, id: PassiveId, level: number): boolean {
  return problems({ ...alloc, [id]: (alloc[id] ?? 0) + 1 }, level).length === 0;
}
export function canRemove(alloc: Allocation, id: PassiveId, level: number): boolean {
  return (alloc[id] ?? 0) > 0 && problems({ ...alloc, [id]: alloc[id]! - 1 }, level).length <= problems(alloc, level).length;
}

export function totalMods(alloc: Allocation): Partial<Mods> {
  const out: Partial<Mods> = {};
  for (const id of PASSIVE_IDS) {
    const r = alloc[id] ?? 0;
    const per = passive(id).per;
    if (r && per) for (const k of Object.keys(per) as Mod[]) out[k] = (out[k] ?? 0) + per[k]! * r;
  }
  return out;
}
