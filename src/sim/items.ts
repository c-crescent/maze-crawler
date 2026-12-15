// Gear (items-economy.md): bases, rarity and affixes, uniques, prices and Scrap.
// An item keeps its affixes as rolls (0–1); their sizes come from the item's tier, so tempering
// an item to a new tier only changes its tier.
import type { Hooks, Mod, StatKey } from './battle';
import type { Rng } from './rng';
import { TUNING as T } from './tuning';
import { UNIQUES, type UniqueDef } from '../content/uniques';

export type Attr = 'str' | 'agi' | 'int' | 'vit';
export type Slot = 'main' | 'off' | 'armor' | 'trinket';
/** Where an item can be worn on a character. */
export type GearSlot = 'main' | 'off' | 'armor' | 't1' | 't2';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'unique';
/** The random rarities, in order. Uniques are hand-made and drop on their own rules. */
export const RARITIES: Exclude<Rarity, 'unique'>[] = ['common', 'uncommon', 'rare', 'epic'];
export const RARITY_NAME: Record<Rarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', unique: 'Unique' };
export function rarityRank(r: Rarity): number { return r === 'unique' ? 4 : RARITIES.indexOf(r); }

export type AffixKey = keyof typeof T.items.affixes;
export interface Affix { k: AffixKey; roll: number }

export interface Item {
  id: number;
  name: string;
  base: string;
  slot: Slot;
  attr: Exclude<Attr, 'vit'>;
  /** Item level: the tier where it dropped, or the tier it was tempered to. */
  tier: number;
  hands: 1 | 2;
  dmg?: number;
  interval?: number;
  ranged?: boolean;
  magic?: boolean;
  /** Base stats only, already scaled to the tier. Affixes are in `affixes`. */
  mods: Mod[];
  req: number; // minimum of `attr`
  rarity: Rarity;
  affixes: Affix[];
  /** A unique's id in content/uniques.ts. */
  unique?: string;
}

interface BaseDef {
  base: string; name: string; slot: Slot; attr: Item['attr']; hands: 1 | 2;
  dmg?: number; interval?: number; ranged?: boolean; magic?: boolean; mods: Mod[];
}

/** Item bases (items-economy.md), kept in tuning.ts. */
export function bases(): BaseDef[] { return T.items.bases as BaseDef[]; }
function baseDef(base: string): BaseDef {
  const d = bases().find((b) => b.base === base);
  if (!d) throw new Error(`unknown item base ${base}`);
  return d;
}

// ---------------- affixes ----------------

/** What each affix adds: an attribute, or a combat stat. `pct` ones show as % and don't grow with tier. */
export const AFFIXES: Record<AffixKey, { name: string; attr?: Exclude<Attr, never>; stat?: StatKey; pct?: boolean; /** Only on this slot. */ slot?: Slot; /** Doesn't roll a size. */ fixed?: boolean }> = {
  str: { name: 'Strength', attr: 'str' },
  agi: { name: 'Agility', attr: 'agi' },
  int: { name: 'Intellect', attr: 'int' },
  vit: { name: 'Vitality', attr: 'vit' },
  physPower: { name: 'Physical Power', stat: 'physPower' },
  magicPower: { name: 'Magic Power', stat: 'magicPower' },
  dmgPct: { name: 'Damage', stat: 'dmgPct', pct: true },
  crit: { name: 'Crit Chance', stat: 'crit', pct: true },
  critDmg: { name: 'Crit Damage', stat: 'critDmg', pct: true },
  haste: { name: 'Haste', stat: 'haste', pct: true },
  maxHp: { name: 'Max HP', stat: 'maxHp' },
  wardMax: { name: 'Ward', stat: 'wardMax' },
  regen: { name: 'Regen', stat: 'regen', pct: true },
  armor: { name: 'Armor', stat: 'armor' },
  mr: { name: 'Magic Resistance', stat: 'mr' },
  evasion: { name: 'Evasion', stat: 'evasion' },
  accuracy: { name: 'Accuracy', stat: 'accuracy' },
  healDone: { name: 'Healing Done', stat: 'healDone', pct: true },
  // No combat stat: the game reads it at forks (maze.md → Fork hints).
  foresight: { name: 'Foresight', pct: true, slot: 'trinket', fixed: true },
};
export const AFFIX_KEYS = Object.keys(AFFIXES) as AffixKey[];

/** Gear grows +50% of base per tier (FA b), half the enemies' step. */
export function gearFactor(tier: number): number { return 1 + T.scaling.tierStep * T.items.tierGrowth * (tier - 1); }

/** An affix's size on an item of this tier. Flat sizes are whole numbers; percentages keep a tenth of a percent. */
export function affixValue(a: Affix, tier: number): number {
  const I = T.items;
  if (AFFIXES[a.k].fixed) return I.affixes[a.k];
  const share = I.affixRollMin + a.roll * (I.affixRollMax - I.affixRollMin);
  const size = I.affixes[a.k] * share;
  if (AFFIXES[a.k].pct) return Math.round(size * 1000) / 1000;
  return Math.max(1, Math.round(size * gearFactor(tier)));
}

/** Roll an affix this slot can have and the item doesn't have yet. */
export function rollAffix(rng: Rng, have: AffixKey[], slot: Slot): Affix {
  const free = AFFIX_KEYS.filter((k) => !have.includes(k) && (!AFFIXES[k].slot || AFFIXES[k].slot === slot));
  return { k: rng.pick(free), roll: rng.next() };
}

// ---------------- making items ----------------

let itemSeq = 1;
export function setItemSeq(n: number): void { itemSeq = Math.max(itemSeq, n); }
export function currentItemSeq(): number { return itemSeq; }

function reqFor(r: Rarity): number { return T.items.reqBase + T.items.reqRarity[r]; }

/** Base stats scaled to the tier. Crit chance on charms doesn't scale. */
function scaledBase(d: BaseDef, tier: number): Pick<Item, 'dmg' | 'mods'> {
  const f = gearFactor(tier);
  return {
    dmg: d.dmg !== undefined ? Math.round(d.dmg * f) : undefined,
    mods: d.mods.map((m) => (m.stat === 'crit' ? { ...m } : { ...m, flat: Math.round((m.flat ?? 0) * f) })),
  };
}

function nameFor(name: string, tier: number): string { return tier > 1 ? `${name} (tier ${tier})` : name; }

/** A plain item of a base. Affixes are added by `rollItem`. */
export function makeItem(base: string, tier: number, rarity: Rarity = 'common', affixes: Affix[] = []): Item {
  const d = baseDef(base);
  return {
    id: itemSeq++,
    name: nameFor(d.name, tier),
    base: d.base, slot: d.slot, attr: d.attr, tier, hands: d.hands,
    ...scaledBase(d, tier),
    interval: d.interval, ranged: d.ranged, magic: d.magic,
    req: reqFor(rarity),
    rarity,
    affixes,
  };
}

export function rollRarity(rng: Rng, min = 0): Exclude<Rarity, 'unique'> {
  const w = T.items.rarityWeights;
  return rng.weighted(RARITIES.slice(min).map((r) => ({ item: r, w: w[r] })));
}

/** A random item of this tier: random base, rarity (at least `minRarity`, 0–3) and affixes. */
export function rollItem(rng: Rng, tier: number, minRarity = 0, base?: string): Item {
  const d = base ? baseDef(base) : rng.pick(bases());
  const min = Math.max(minRarity, d.slot === 'trinket' ? T.items.trinketMinRarity : 0);
  const rarity = rollRarity(rng, min);
  const affixes: Affix[] = [];
  for (let i = 0; i < T.items.affixCount[rarity]; i++) affixes.push(rollAffix(rng, affixes.map((a) => a.k), d.slot));
  return makeItem(d.base, tier, rarity, affixes);
}

/** 0.1 name kept for callers: a random item with the drop rules. */
export function randomItem(rng: Rng, tier: number): Item { return rollItem(rng, tier); }

/** A unique of this theme's pool, or undefined if the pool is empty. Prefers ones not in `found` (Wardens, Q22 a). */
export function rollUnique(rng: Rng, tier: number, theme: string, found: string[] = []): Item | undefined {
  const all = Object.values(UNIQUES).filter((u) => u.theme === theme);
  if (!all.length) return undefined;
  const fresh = all.filter((u) => !found.includes(u.id));
  const pool = fresh.length ? fresh : all;
  return makeUnique(rng.pick(pool).id, tier);
}

export function makeUnique(id: string, tier: number): Item {
  const u = UNIQUES[id];
  const it = makeItem(u.base, tier, 'unique', u.affixes.map(([k, roll]) => ({ k, roll })));
  it.unique = id;
  it.name = u.name;
  return it;
}

export function uniqueDef(it: Item): UniqueDef | undefined { return it.unique ? UNIQUES[it.unique] : undefined; }

/** Raise (or set) an item's level to a tier: base stats and flat affixes follow. */
export function retier(it: Item, tier: number): void {
  const d = baseDef(it.base);
  Object.assign(it, scaledBase(d, tier));
  it.tier = tier;
  it.name = it.unique ? UNIQUES[it.unique].name : nameFor(d.name, tier);
}

// ---------------- what an item gives ----------------

/** Combat stat mods: base stats, stat affixes, and a unique's fixed mods. */
export function itemMods(it: Item): Mod[] {
  const out: Mod[] = it.mods.map((m) => ({ ...m }));
  for (const a of it.affixes) {
    const s = AFFIXES[a.k].stat;
    if (s) out.push({ stat: s, flat: affixValue(a, it.tier) });
  }
  const u = uniqueDef(it);
  if (u?.mods) out.push(...u.mods);
  return out;
}

/** Attribute affixes (Str, Agi, Int, Vit). They count for stats, not for item requirements. */
export function itemAttrs(it: Item): Partial<Record<Attr, number>> {
  const out: Partial<Record<Attr, number>> = {};
  for (const a of it.affixes) {
    const at = AFFIXES[a.k].attr;
    if (at) out[at] = (out[at] ?? 0) + affixValue(a, it.tier);
  }
  return out;
}

export function itemHooks(it: Item): Hooks | undefined { return uniqueDef(it)?.hooks; }

// ---------------- prices ----------------

/** Scrap per salvaged item: by rarity, × the item's tier (items-economy.md: Currencies). */
export function scrapValue(it: Item): number { return T.rewards.scrap[it.rarity] * it.tier; }
export function buyPrice(it: Item): number { return T.merchant.price[it.rarity] * it.tier; }
export function sellPrice(it: Item): number { return Math.max(1, Math.floor(buyPrice(it) * T.merchant.sellShare)); }

// ---------------- display ----------------

export const ATTR_FULL = { str: 'Strength', agi: 'Agility', int: 'Intellect' } as const;
const STAT_FULL: Record<string, string> = { magicPower: 'Magic Power', armor: 'Armor', evasion: 'Evasion', wardMax: 'Ward' };
const STAT_LABEL: Record<string, string> = { magicPower: 'magic power', armor: 'armor', evasion: 'evasion', wardMax: 'ward' };

function fmtPct(v: number): string { return `${Math.round(v * 1000) / 10}%`; }

export function affixText(a: Affix, tier: number): string {
  const d = AFFIXES[a.k];
  const v = affixValue(a, tier);
  if (a.k === 'foresight') return `${d.name}: ${fmtPct(v)} chance per fork to reveal it`;
  return `+${d.pct ? fmtPct(v) : v} ${d.name}`;
}

/** One line of text for a dropdown. */
export function describeItem(it: Item): string {
  const parts: string[] = [];
  if (it.rarity !== 'common') parts.push(RARITY_NAME[it.rarity]);
  if (it.dmg !== undefined) parts.push(`${it.dmg} ${it.magic ? 'magic' : ''} dmg / ${it.interval}s`.replace('  ', ' '));
  if (it.hands === 2) parts.push('two-handed');
  if (it.ranged && !it.magic) parts.push('ranged');
  for (const m of it.mods) {
    if (m.stat === 'crit') parts.push(`+${Math.round((m.flat ?? 0) * 100)}% crit`);
    else parts.push(`+${m.flat} ${STAT_LABEL[m.stat] ?? m.stat}`);
  }
  for (const a of it.affixes) parts.push(affixText(a, it.tier));
  parts.push(`requires ${it.req} ${it.attr.toUpperCase()}`);
  return parts.join(' · ');
}

export type LineKind = 'stat' | 'affix' | 'unique' | 'trait' | 'req';

/** An item's lines for display: base stats, affixes, a unique's effect, traits, then the requirement. */
export function itemLines(it: Item): { text: string; kind: LineKind }[] {
  const out: { text: string; kind: LineKind }[] = [];
  if (it.dmg !== undefined) out.push({ kind: 'stat', text: `${it.dmg} ${it.magic ? 'Magic Damage' : 'Damage'} every ${it.interval} s` });
  for (const m of it.mods) {
    if (m.stat === 'crit') out.push({ kind: 'stat', text: `+${Math.round((m.flat ?? 0) * 100)}% Crit Chance` });
    else out.push({ kind: 'stat', text: `+${m.flat} ${STAT_FULL[m.stat] ?? m.stat}` });
  }
  for (const a of it.affixes) out.push({ kind: 'affix', text: affixText(a, it.tier) });
  const u = uniqueDef(it);
  if (u) out.push({ kind: 'unique', text: u.effect });
  const traits = [it.hands === 2 ? 'Two-handed' : '', it.ranged && !it.magic ? 'Ranged' : ''].filter(Boolean);
  if (traits.length) out.push({ kind: 'trait', text: traits.join(' · ') });
  out.push({ kind: 'req', text: `Requires ${it.req} ${ATTR_FULL[it.attr]}` });
  return out;
}
