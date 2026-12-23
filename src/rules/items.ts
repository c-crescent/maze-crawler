import { AFFIXES, BASES, DROPS, RARE_NAMES, affix, type AffixId, type Attributes, type Base, type Kind, type Rarity, type StatKey, type StatRoll } from '../data/items';
import { FLASK, WEAPONS } from '../data/numbers';
import type { Rng } from './rng';

export interface AffixRoll { id: AffixId; tier: number; values: number[] }
export interface Item { id: string; base: string; level: number; rarity: Rarity; name: string; innate: number; affixes: AffixRoll[] }
export type FlaskKind = 'life' | 'mana' | 'cleanse';
export interface Flask { id: string; flask: FlaskKind; level: number; charges: number }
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
  return on.includes(WEAPONS[base.weapon.type].hands === 1 ? 'one' : 'two');
}

function rollValue(rng: Rng, [min, max]: readonly [number, number]): number {
  return Number.isInteger(max) ? rng.int(min, max) : Math.round(rng.range(min, max) * 10) / 10;
}

function rollAffixes(rng: Rng, base: Base, level: number, count: number, perKind: number): AffixRoll[] {
  const out: AffixRoll[] = [];
  while (out.length < count) {
    const options = (Object.keys(AFFIXES) as AffixId[]).filter((id) => {
      const a = affix(id);
      return fits(id, base) && a.tiers[0]!.at <= level && !out.some((o) => affix(o.id).family === a.family) && out.filter((o) => affix(o.id).kind === a.kind).length < perKind;
    });
    if (!options.length) break;
    const id = one(rng, options);
    const open = affix(id).tiers.filter((t) => t.at <= level);
    const tier = rng.int(0, open.length - 1); // every tier is equally likely (AF3 e)
    out.push({ id, tier, values: open[tier]!.ranges.map((r) => rollValue(rng, r)) });
  }
  return out;
}

export function rollItem(rng: Rng, level: number, rarity: Rarity, baseId?: string): Item {
  let base = baseId ? BASES[baseId] : undefined;
  if (!base) {
    const kind = pickWeighted<Kind>(rng, DROPS.kinds);
    const pool = Object.values(BASES).filter((b) => b.kind === kind && b.at <= level);
    // GAP: newer bases drop more often than old ones.
    const top = Math.max(...pool.map((b) => b.at));
    const recent = pool.filter((b) => (['belt', 'ring', 'amulet'].includes(kind) ? true : b.at >= top - 10));
    base = one(rng, rng.chance(0.85) ? recent.filter((b) => b.at === top || rng.chance(0.4)).concat(recent.filter((b) => b.at === top)) : pool);
  }
  const affixes = rarity === 'common' ? [] : rarity === 'magic' ? rollAffixes(rng, base, level, rng.int(1, 2), 1) : rollAffixes(rng, base, level, one(rng, DROPS.rareAffixes), 3);
  const prefix = affixes.find((a) => affix(a.id).kind === 'prefix');
  const suffix = affixes.find((a) => affix(a.id).kind === 'suffix');
  const name = rarity === 'rare' ? `${one(rng, RARE_NAMES.first)} ${one(rng, RARE_NAMES.second)}`
    : `${prefix ? `${affix(prefix.id).name} ` : ''}${base.name}${suffix ? ` ${affix(suffix.id).name}` : ''}`;
  return { id: newId(rng), base: base.id, level, rarity, name, innate: rollValue(rng, base.innate.range), affixes };
}

export const newFlask = (rng: Rng, flask: FlaskKind, level: number): Flask => ({ id: newId(rng), flask, level, charges: FLASK.charges });
export const flaskValue = (f: Flask) => (f.flask === 'life' ? Math.round(FLASK.life(f.level)) : f.flask === 'mana' ? Math.round(FLASK.mana(f.level)) : 0);
export const FLASK_NAMES: Record<FlaskKind, string> = { life: 'Life Flask', mana: 'Mana Flask', cleanse: 'Cleansing Flask' };

/** One roll per fight, plus 4% per pack for a flask (DR1 b, DQ3 a, PC3 a). */
export function rollLoot(rng: Rng, kind: 'normal' | 'elite' | 'boss', level: number, packs: number): Loot[] {
  const n = kind === 'boss' ? 3 : kind === 'elite' ? rng.int(1, 2) : rng.chance(DROPS.normalChance) ? 1 : 0;
  const [common, magic] = DROPS.rarity[kind];
  const out: Loot[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng.next();
    out.push(rollItem(rng, level, r < common ? 'common' : r < common + magic ? 'magic' : 'rare'));
  }
  for (let i = 0; i < packs; i++) if (rng.chance(DROPS.flaskPerPack)) out.push(newFlask(rng, pickWeighted<FlaskKind>(rng, DROPS.flaskKinds), level));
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
const DEFENCE_WORDS = { armour: 'armour', evasion: 'evasion', ward: 'ward', 'armour-evasion': 'armour and evasion', 'armour-ward': 'armour and ward', 'evasion-ward': 'evasion and ward' };
export function affixText(a: AffixRoll, base: Base): string {
  const def = affix(a.id);
  const d = base.defence;
  if (a.id === 'defFlat' && d?.line.includes('-')) {
    const [x, y] = d.line.split('-') as [string, string];
    return `+${Math.round(a.values[0]! * 0.5)} ${x}, +${Math.round(a.values[0]! * (y === 'ward' ? 0.15 : 0.5))} ${y}`;
  }
  return def.text.replace(/\{(\d)\}/g, (_, i) => String(a.values[+i])).replace('{defence}', d ? DEFENCE_WORDS[d.line] : '');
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
