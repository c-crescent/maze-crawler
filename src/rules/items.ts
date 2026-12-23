import { AFFIXES, BASES, DROPS, RARE_NAMES, affix, type AffixId, type Attributes, type Base, type Kind, type Rarity, type StatKey, type StatRoll } from '../data/items';
import { FLASK, WEAPONS } from '../data/numbers';
import { FLASK_AFFIXES, FLASK_KINDS, FLASK_SPLIT, FLASKS, flaskAffix, NEW_FLASKS, type FlaskAffixId, type FlaskGroup, type FlaskKind, type FlaskStat } from '../data/flasks';
import type { Rng } from './rng';

export type { FlaskKind };

export interface AffixRoll {
  id: AffixId; tier: number; values: number[];
  /** The one affix you chose at the bench (CS4). */
  crafted?: true;
  /** Locked for good. */
  sealed?: true;
}
export interface Item { id: string; base: string; level: number; rarity: Rarity; name: string; innate: number; affixes: AffixRoll[];
  /** Copies and halves can't be crafted. */
  fixed?: true;
  /** Held prefixes or suffixes (CS6). Each hold takes a place on the other side. */
  holds?: ('prefix' | 'suffix')[];
  /** Foresee was used on it: decides its next result at the bench. */
  foreseen?: number;
}
export interface FlaskAffixRoll { id: FlaskAffixId; tier: number; values: number[]; crafted?: true; sealed?: true }
/** Never Rare. */
export interface Flask { id: string; flask: FlaskKind; level: number; charges: number; rarity: 'common' | 'magic'; affixes: FlaskAffixRoll[]; fixed?: true; holds?: ('prefix' | 'suffix')[]; foreseen?: number }
export type Loot = Item | Flask;
export const isFlask = (x: Loot): x is Flask => 'flask' in x;

export type GearSlot = 'weapon' | 'offhand' | 'helmet' | 'body' | 'gloves' | 'boots' | 'belt' | 'amulet' | 'ring1' | 'ring2';
export const GEAR_SLOTS: GearSlot[] = ['weapon', 'offhand', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2'];
export type Equipment = Partial<Record<GearSlot, Item>>;

export const baseOf = (item: Item): Base => BASES[item.base]!;
export const twoHanded = (item: Item | undefined): boolean => !!item && baseOf(item).weapon !== undefined && WEAPONS[baseOf(item).weapon!.type].hands === 2;

/** Where an item can go, given what's in your main hand. */
export function slotsFor(item: Item, worn: Equipment): GearSlot[] {
  const b = baseOf(item);
  if (b.kind === 'weapon') return twoHanded(item) || !worn.weapon || twoHanded(worn.weapon) ? ['weapon'] : ['weapon', 'offhand'];
  if (b.kind === 'shield') return ['offhand'];
  if (b.kind === 'ring') return ['ring1', 'ring2'];
  return [b.kind];
}

// ---------- Rolling ----------
const pickWeighted = <T extends string>(rng: Rng, weights: Partial<Record<T, number>>): T => {
  const all = Object.entries(weights) as [T, number][];
  let left = rng.next() * all.reduce((a, [, w]) => a + w, 0);
  for (const [id, w] of all) if ((left -= w) < 0) return id;
  return all[all.length - 1]![0];
};
const one = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng.next() * xs.length)]!;
const newId = (rng: Rng) => Math.floor(rng.next() * 2 ** 40).toString(36);

export function fits(id: AffixId, base: Base): boolean {
  const on = affix(id).on;
  if (id === 'defFlat' && base.defence?.line === 'ward') return false;
  if (id === 'defFlatWard' && base.defence?.line !== 'ward') return false;
  if (on.includes(base.kind)) return true;
  if (!base.weapon) return false;
  return on.includes(base.weapon.type) || on.includes(WEAPONS[base.weapon.type].hands === 1 ? 'one' : 'two');
}

function rollValue(rng: Rng, [min, max]: readonly [number, number]): number {
  return Number.isInteger(max) ? rng.int(min, max) : Math.round(rng.range(min, max) * 10) / 10;
}

/** The tiers of an affix that an item level opens. */
export const openTiers = <T extends { at: number }>(tiers: readonly T[], level: number): T[] => tiers.filter((t) => t.at <= level);
/** Affixes that could still be added to an item: they fit the base and level, their family is new, and their side has a free place. */
export function affixOptions(base: Base, level: number, taken: readonly AffixRoll[], perKind: { prefix: number; suffix: number }): AffixId[] {
  return (Object.keys(AFFIXES) as AffixId[]).filter((id) => {
    const a = affix(id);
    return fits(id, base) && a.tiers[0]!.at <= level && !taken.some((o) => affix(o.id).family === a.family) && taken.filter((o) => affix(o.id).kind === a.kind).length < perKind[a.kind];
  });
}
/** An affix at a random tier, every open tier equally likely (AF3 e), or at the one you name. */
export function rollAffix(rng: Rng, id: AffixId, level: number, tier = rng.int(0, openTiers(affix(id).tiers, level).length - 1)): AffixRoll {
  return { id, tier, values: affix(id).tiers[tier]!.ranges.map((r) => rollValue(rng, r)) };
}

function rollAffixes(rng: Rng, base: Base, level: number, count: number, perKind: number): AffixRoll[] {
  const out: AffixRoll[] = [];
  while (out.length < count) {
    const options = affixOptions(base, level, out, { prefix: perKind, suffix: perKind });
    if (!options.length) break;
    out.push(rollAffix(rng, one(rng, options), level));
  }
  return out;
}

/** Common shows the base, Magic its affixes, and Rare gets two random words. */
export function itemName(rng: Rng, base: Base, rarity: Rarity, affixes: readonly AffixRoll[]): string {
  return rarity === 'rare' ? `${one(rng, RARE_NAMES.first)} ${one(rng, RARE_NAMES.second)}` : affixedName(base.name, affixes.map((a) => affix(a.id)));
}
function affixedName(base: string, affixes: { kind: 'prefix' | 'suffix'; name: string }[]): string {
  const [prefix, suffix] = (['prefix', 'suffix'] as const).map((k) => affixes.find((a) => a.kind === k)?.name);
  return [prefix, base, suffix].filter(Boolean).join(' ');
}

export function rollItem(rng: Rng, level: number, rarity: Rarity, baseId?: string): Item {
  let base = baseId ? BASES[baseId] : undefined;
  if (!base) {
    const kind = pickWeighted<Kind>(rng, DROPS.kinds);
    const pool = Object.values(BASES).filter((b) => b.kind === kind && b.at <= level);
    // Newer bases drop more often than old ones.
    const top = Math.max(...pool.map((b) => b.at));
    const recent = pool.filter((b) => (['belt', 'ring', 'amulet'].includes(kind) ? true : b.at >= top - 10));
    base = one(rng, rng.chance(0.85) ? recent.filter((b) => b.at === top || rng.chance(0.4)).concat(recent.filter((b) => b.at === top)) : pool);
  }
  const affixes = rarity === 'common' ? [] : rarity === 'magic' ? rollAffixes(rng, base, level, rng.int(1, 2), 1) : rollAffixes(rng, base, level, one(rng, DROPS.rareAffixes), 3);
  const name = itemName(rng, base, rarity, affixes);
  return { id: newId(rng), base: base.id, level, rarity, name, innate: rollValue(rng, base.innate.range), affixes };
}

// ---------- Flasks ----------
export const flaskFits = (id: FlaskAffixId, flask: FlaskKind) => flaskAffix(id).on.includes(FLASKS[flask].group) && !(flask === 'cleanse' && flaskAffix(id).notCleanse);
/** Affixes that could still be added: at most 1 prefix and 1 suffix. */
export const flaskAffixOptions = (flask: FlaskKind, level: number, taken: readonly FlaskAffixRoll[]): FlaskAffixId[] =>
  (Object.keys(FLASK_AFFIXES) as FlaskAffixId[]).filter((id) => flaskFits(id, flask) && flaskAffix(id).tiers[0]!.at <= level && !taken.some((o) => flaskAffix(o.id).kind === flaskAffix(id).kind));
export function rollFlaskAffix(rng: Rng, id: FlaskAffixId, level: number, tier = rng.int(0, openTiers(flaskAffix(id).tiers, level).length - 1)): FlaskAffixRoll {
  return { id, tier, values: flaskAffix(id).tiers[tier]!.ranges.map((r) => rollValue(rng, r)) };
}
/** A full flask. A Magic one gets 1 or 2 affixes, like other Magic items. */
export function newFlask(rng: Rng, flask: FlaskKind, level: number, rarity: Flask['rarity'] = 'common'): Flask {
  const f: Flask = { id: newId(rng), flask, level, charges: 0, rarity, affixes: [] };
  for (let left = rarity === 'magic' ? rng.int(1, 2) : 0; left > 0; left--) {
    const options = flaskAffixOptions(flask, level, f.affixes);
    if (options.length) f.affixes.push(rollFlaskAffix(rng, one(rng, options), level));
  }
  if (!f.affixes.length) f.rarity = 'common'; // nothing fits a life or mana flask of item level 1
  f.charges = maxCharges(f);
  return f;
}
/** What kind of utility flask turns up: every one whose level is reached, equally likely (UF4 a). */
export const rollUtility = (rng: Rng, level: number): FlaskKind =>
  NEW_FLASKS && level >= FLASKS.raincoat.at ? one(rng, FLASK_KINDS.filter((k) => FLASKS[k].group === 'utility' && FLASKS[k].at <= level)) : 'cleanse';
/** A dropped flask. Magic ones drop at gear's odds, Rares counted as Magic (FA3 a). */
export function rollFlask(rng: Rng, kind: 'normal' | 'elite' | 'boss', level: number): Flask {
  const group = pickWeighted<FlaskGroup>(rng, NEW_FLASKS && level >= FLASKS.raincoat.at ? FLASK_SPLIT.later : FLASK_SPLIT.early);
  return newFlask(rng, group === 'utility' ? rollUtility(rng, level) : group, level, NEW_FLASKS && !rng.chance(DROPS.rarity[kind][0]) ? 'magic' : 'common');
}
/** The sum of one number over a flask's affixes. */
export const flaskStat = (f: Flask, stat: FlaskStat) => f.affixes.reduce((sum, a) => { const i = flaskAffix(a.id).stats.indexOf(stat); return i < 0 ? sum : sum + a.values[i]!; }, 0);
export const maxCharges = (f: Flask) => FLASKS[f.flask].max + flaskStat(f, 'maxCharges');
export const chargesPerUse = (f: Flask) => Math.round(FLASKS[f.flask].perUse * (1 + (flaskStat(f, 'morePerUse') - flaskStat(f, 'fewerPerUse')) / 100));
export const usesLeft = (f: Flask) => Math.floor(f.charges / chargesPerUse(f));
/** What a life or mana flask restores. "More at low life" isn't in it. */
export const flaskValue = (f: Flask) => (f.flask === 'life' || f.flask === 'mana' ? Math.round(FLASK[f.flask](f.level) * (1 + flaskStat(f, 'more') / 100)) : 0);
export const flaskName = (f: Flask) => affixedName(FLASKS[f.flask].name, f.affixes.map((a) => flaskAffix(a.id)));
export const flaskAffixText = (a: FlaskAffixRoll) => fill(flaskAffix(a.id).text, a.values);

/** One roll per fight, plus 4% per pack for a flask (DR1 b, DQ3 a, PC3 a). */
export function rollLoot(rng: Rng, kind: 'normal' | 'elite' | 'boss', level: number, packs: number): Loot[] {
  const n = kind === 'boss' ? 3 : kind === 'elite' ? rng.int(1, 2) : rng.chance(DROPS.normalChance) ? 1 : 0;
  const [common, magic] = DROPS.rarity[kind];
  const out: Loot[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng.next();
    out.push(rollItem(rng, level, r < common ? 'common' : r < common + magic ? 'magic' : 'rare'));
  }
  for (let i = 0; i < packs; i++) if (rng.chance(DROPS.flaskPerPack)) out.push(rollFlask(rng, kind, level));
  return out;
}

// ---------- Reading an item ----------
export function statsOf(item: Item): StatRoll {
  const out: StatRoll = {};
  const add = (k: StatKey, v: number) => (out[k] = (out[k] ?? 0) + v);
  add(baseOf(item).innate.stat, item.innate);
  for (const a of item.affixes) affix(a.id).stats.forEach((k, i) => add(k, a.values[i]!));
  return out;
}

/** Armour, evasion and ward of one piece, its own affixes included. A flat affix is split on pieces with two defences. */
export function defencesOf(item: Item): { armour: number; evasion: number; ward: number } {
  const d = baseOf(item).defence;
  if (!d) return { armour: 0, evasion: 0, ward: 0 };
  const s = statsOf(item);
  const flat = s.defFlat ?? 0;
  const inc = 1 + (s.defInc ?? 0) / 100;
  const share = d.line.includes('-') ? 0.5 : 1;
  const wardShare = d.line === 'ward' ? 1 : 0.15;
  const get = (base: number, part: number) => (base > 0 ? (base + flat * part) * inc : 0);
  return { armour: get(d.armour, share), evasion: get(d.evasion, share), ward: get(d.ward, wardShare) };
}
const fill = (text: string, values: readonly number[]) => text.replace(/\{(\d)\}/g, (_, i) => String(values[+i]));
const DEFENCE_WORDS = { armour: 'armour', evasion: 'evasion', ward: 'ward', 'armour-evasion': 'armour and evasion', 'armour-ward': 'armour and ward', 'evasion-ward': 'evasion and ward' };
export function affixText(a: AffixRoll, base: Base): string {
  const def = affix(a.id);
  const d = base.defence;
  if (a.id === 'defFlat' && d?.line.includes('-')) {
    const [x, y] = d.line.split('-') as [string, string];
    return `+${Math.round(a.values[0]! * 0.5)} ${x}, +${Math.round(a.values[0]! * (y === 'ward' ? 0.15 : 0.5))} ${y}`;
  }
  return fill(def.text, a.values).replace('{defence}', d ? DEFENCE_WORDS[d.line] : '');
}
export const innateText = (item: Item) => baseOf(item).innate.text.replace('{0}', String(item.innate));

const EMPTY: Attributes = { strength: 0, dexterity: 0, intelligence: 0 };
/**
 * Works out which items you can use. An item whose requirement isn't met turns inactive, which can turn others
 * inactive too (X3 a). Attributes on the item itself count (G14 b).
 */
export function activeGear(worn: Equipment, own: Attributes): { active: Equipment; inactive: Set<GearSlot>; attributes: Attributes } {
  const inactive = new Set<GearSlot>();
  for (;;) {
    const total = { ...EMPTY, strength: own.strength, dexterity: own.dexterity, intelligence: own.intelligence };
    const live = GEAR_SLOTS.filter((s) => worn[s] && !inactive.has(s));
    for (const slot of live) {
      const s = statsOf(worn[slot]!);
      for (const k of Object.keys(total) as (keyof Attributes)[]) total[k] += (s[k] ?? 0) + (s.allAttributes ?? 0);
    }
    const fail = live.filter((slot) => Object.entries(baseOf(worn[slot]!).needs).some(([k, v]) => total[k as keyof Attributes] < v));
    if (!fail.length) {
      const active: Equipment = {};
      for (const s of live) active[s] = worn[s];
      return { active, inactive, attributes: total };
    }
    for (const s of fail) inactive.add(s);
  }
}
