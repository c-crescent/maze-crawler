// Gear (items-economy.md): bases, rarity and affixes, uniques, prices and Scrap.
// An item keeps its affixes as rolls (0–1); their sizes come from the item's tier, so tempering
// an item to a new tier only changes its tier.
import type { Hooks, Mod, StatKey } from './battle';
import type { Rng } from './rng';
import { TUNING as T } from './tuning';
import { UNIQUES, type UniqueDef } from '../content/uniques';
import { AFFIXES as AFFIX_TABLE, STAT_PARTS, type AffixDef, type AffixSide, type Fit, type StatPartKey } from '../content/affixes';
import { AFFIX_NAMES } from '../content/affixNames';

export type Attr = 'str' | 'agi' | 'int' | 'vit';
export type Slot = 'main' | 'off' | 'armor' | 'trinket';
/** Where an item can be worn on a character. */
export type GearSlot = 'main' | 'off' | 'armor' | 't1' | 't2';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'unique';
/** The random rarities, in order. Uniques are hand-made and drop on their own rules. */
export const RARITIES: Exclude<Rarity, 'unique'>[] = ['common', 'uncommon', 'rare', 'epic'];
export const RARITY_NAME: Record<Rarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', unique: 'Unique' };
export function rarityRank(r: Rarity): number { return r === 'unique' ? 4 : RARITIES.indexOf(r); }

export type AffixKey = keyof typeof AFFIX_TABLE;
/** An affix on an item: its key and its roll (0–1), read at the item's tier. */
export interface Affix { k: AffixKey; roll: number }
export type { AffixSide, Fit } from '../content/affixes';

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

/** Every affix, generic and special (content/affixes.ts). */
export const AFFIXES: Record<AffixKey, AffixDef> = AFFIX_TABLE;
export const AFFIX_KEYS = Object.keys(AFFIXES) as AffixKey[];
const SLOT_COL: Record<Slot, number> = { main: 0, off: 1, armor: 2, trinket: 3 };

/** Gear grows +50% of base per tier (FA b), half the enemies' step. */
export function gearFactor(tier: number): number { return 1 + T.scaling.tierStep * T.items.tierGrowth * (tier - 1); }

/** How a stat part grows with the item's tier (affix-plan.md → Sizes). */
function growth(kind: 'flat' | 'hp' | 'pct' | 'none', tier: number): number {
  const I = T.items;
  const rate = kind === 'flat' ? I.tierGrowth : kind === 'hp' ? I.hpTierGrowth : kind === 'pct' ? I.pctTierGrowth : 0;
  return 1 + T.scaling.tierStep * rate * (tier - 1);
}

function rollShare(a: Affix): number {
  const I = T.items;
  return AFFIXES[a.k].fixed ? 1 : I.affixRollMin + a.roll * (I.affixRollMax - I.affixRollMin);
}

/** A generic affix's values, one per stat it gives, at this tier. Flat sizes are whole numbers (at least 1); percentages keep a tenth of a percent. */
export function affixParts(a: Affix, tier: number): { k: StatPartKey; v: number }[] {
  const d = AFFIXES[a.k];
  return (d.parts ?? []).map((p) => {
    const sp = STAT_PARTS[p.k];
    const size = T.items.affixes[p.k] * (p.share ?? T.items.hybridShare) * rollShare(a) * growth(sp.grow, tier);
    const v = 'pct' in sp && sp.pct ? Math.round(size * 1000) / 1000 : Math.max(1, Math.round(size));
    return { k: p.k, v };
  });
}

/** An affix's size on an item of this tier: a generic one's first stat, or a special one's (which don't grow). */
export function affixValue(a: Affix, tier: number): number {
  const d = AFFIXES[a.k];
  if (d.parts) return affixParts(a, tier)[0].v;
  return Math.round(T.items.affixes[a.k as keyof typeof T.items.affixes] * rollShare(a) * 1000) / 1000;
}

/**
 * Which tier an affix's roll falls in: 1 is the top of the 75–125% range, `affixRollTiers` the bottom.
 * Undefined for affixes that don't roll a size (Glass Edge, First Blood, Foresight).
 */
export function affixRollTier(a: Affix): number | undefined {
  if (AFFIXES[a.k].fixed) return undefined;
  const n = T.items.affixRollTiers;
  return Math.max(1, n - Math.min(n - 1, Math.floor(a.roll * n)));
}

export function affixSide(k: AffixKey): AffixSide { return AFFIXES[k].side; }

/** Who can roll on an item: its slot and its base attribute. */
export interface RollTarget { slot: Slot; attr: Exclude<Attr, 'vit'> }

/**
 * Roll an affix for one side (affix-plan.md → Rolling). Generic ones pick by slot weight × attribute fit, never
 * one the item has or a second hybrid; special ones (trinkets) evenly from that side's special pool.
 */
/** `not`: an affix that mustn't come back (the one a reroll replaces). */
export function rollAffix(rng: Rng, on: RollTarget, side: AffixSide, have: AffixKey[] = [], special = false, not?: AffixKey): Affix {
  const I = T.items;
  const hasHybrid = have.some((k) => AFFIXES[k].hybrid);
  const pool = AFFIX_KEYS.flatMap((k) => {
    const d = AFFIXES[k];
    if (d.side !== side || !!d.special !== special || have.includes(k) || k === not) return [];
    if (special) return [{ item: k, w: 1 }];
    if (d.hybrid && hasHybrid) return [];
    if (d.trinketOnly && on.slot !== 'trinket') return [];
    const w = (d.w?.[SLOT_COL[on.slot]] ?? 0) * I.slotWeight * (!d.fits.length || d.fits.includes(on.attr) ? 1 : I.offFit);
    return w > 0 ? [{ item: k, w }] : [];
  });
  return { k: rng.weighted(pool), roll: rng.next() };
}

/** Random affixes for an item: prefixes and suffixes by rarity; a trinket's first one is special. */
export function rollAffixes(rng: Rng, on: RollTarget, rarity: Exclude<Rarity, 'unique'>): Affix[] {
  const n = T.items.affixCount[rarity];
  if (!n) return [];
  const [p, q] = T.items.affixSides[rarity];
  // An Uncommon's one affix takes either side.
  const sides: AffixSide[] = p + q ? [...Array(p).fill('prefix'), ...Array(q).fill('suffix')] : [rng.chance(0.5) ? 'prefix' : 'suffix'];
  const out: Affix[] = [];
  if (on.slot === 'trinket') {
    const first: AffixSide = sides.length === 1 ? sides[0] : rng.chance(0.5) ? 'prefix' : 'suffix';
    sides.splice(sides.indexOf(first), 1);
    out.push(rollAffix(rng, on, first, [], true));
  }
  for (const side of sides) out.push(rollAffix(rng, on, side, out.map((a) => a.k)));
  return out;
}

// ---------------- requirements ----------------

export interface Req { attr: Fit; n: number }

/** The attribute an affix asks for on this item: the base's if it fits (or fits any, or is special), else its first. */
function reqAttr(k: AffixKey, base: Fit): Fit {
  const d = AFFIXES[k];
  return d.special || !d.fits.length || d.fits.includes(base) ? base : d.fits[0];
}

/**
 * What an item asks of its wearer (affix-plan.md → Requirements): 10 of the base's attribute and 2.5 per affix,
 * an off-attribute affix starting its own attribute at 10, all × (1 + 0.3 × (tier − 1)), rounded up.
 * A unique's effect counts as an affix on the base's attribute.
 */
export function itemReqs(it: Pick<Item, 'attr' | 'tier' | 'affixes' | 'unique'>): Req[] {
  const I = T.items;
  const need = new Map<Fit, number>([[it.attr, I.reqBase]]);
  const add = (at: Fit) => need.set(at, (need.get(at) ?? I.reqBase) + I.reqPerAffix);
  for (const a of it.affixes) add(reqAttr(a.k, it.attr));
  if (it.unique) add(it.attr);
  const r = 1 + I.reqTierGrowth * (it.tier - 1);
  return [...need].map(([attr, n]) => ({ attr, n: Math.ceil(n * r - 1e-9) }));
}

/** The requirements a character's attributes don't meet. */
export function unmetReqs(it: Item, attrs: Record<Fit, number>): Req[] { return itemReqs(it).filter((q) => attrs[q.attr] < q.n); }

export function reqText(reqs: Req[], short = false): string {
  return reqs.map((q) => `${q.n} ${short ? q.attr.toUpperCase() : ATTR_FULL[q.attr]}`).join(', ');
}

// ---------------- making items ----------------

let itemSeq = 1;
export function setItemSeq(n: number): void { itemSeq = Math.max(itemSeq, n); }
export function currentItemSeq(): number { return itemSeq; }

/** Base stats scaled to the tier. Crit chance on charms doesn't scale. */
function scaledBase(d: BaseDef, tier: number): Pick<Item, 'dmg' | 'mods'> {
  const f = gearFactor(tier);
  return {
    dmg: d.dmg !== undefined ? Math.round(d.dmg * f) : undefined,
    mods: d.mods.map((m) => (m.stat === 'crit' ? { ...m } : { ...m, flat: Math.round((m.flat ?? 0) * f) })),
  };
}

/** An affix's name on an item: by its roll tier, or its only one. */
export function affixName(a: Affix): string {
  const names = AFFIX_NAMES[a.k];
  return names.length === 1 ? names[0] : names[names.length - (affixRollTier(a) ?? 1)];
}

/** The affix that names an item on one side: a special one, else the best roll tier, else the first on the item. */
function namingAffix(affixes: Affix[], side: AffixSide): Affix | undefined {
  const rank = (a: Affix) => (AFFIXES[a.k].special ? 0 : affixRollTier(a) ?? 1);
  return affixes.filter((a) => affixSide(a.k) === side).reduce<Affix | undefined>((best, a) => (best && rank(best) <= rank(a) ? best : a), undefined);
}

/** What an item is called: a unique's own name, or its base with its best prefix and suffix ("Stout Plate of the Ox"). */
export function itemName(it: Pick<Item, 'base' | 'affixes' | 'unique'>): string {
  if (it.unique) return UNIQUES[it.unique].name;
  const p = namingAffix(it.affixes, 'prefix'), s = namingAffix(it.affixes, 'suffix');
  return [p && affixName(p), baseDef(it.base).name, s && affixName(s)].filter(Boolean).join(' ');
}

/** An item's name with its tier, for plain text. On screen the tier is a separate tag. */
export function itemLabel(it: Item): string { return it.tier > 1 ? `${it.name} (tier ${it.tier})` : it.name; }

/** A plain item of a base. Affixes are added by `rollItem`. */
export function makeItem(base: string, tier: number, rarity: Rarity = 'common', affixes: Affix[] = []): Item {
  const d = baseDef(base);
  return {
    id: itemSeq++,
    name: itemName({ base: d.base, affixes }),
    base: d.base, slot: d.slot, attr: d.attr, tier, hands: d.hands,
    ...scaledBase(d, tier),
    interval: d.interval, ranged: d.ranged, magic: d.magic,
    rarity,
    affixes,
  };
}

export function rollRarity(rng: Rng, min = 0): Exclude<Rarity, 'unique'> {
  const w = T.items.rarityWeights;
  return rng.weighted(RARITIES.slice(min).map((r) => ({ item: r, w: w[r] })));
}

/**
 * A random item of this tier: random base, rarity (at least `minRarity`, 0–3) and affixes.
 * `luck`: the chance to come one rarity higher (Lucky Find); Epic stays the top.
 * `rarity`: an exact rarity instead of a roll (merchant stock).
 */
export function rollItem(rng: Rng, tier: number, minRarity = 0, base?: string, luck = 0, rarity?: Exclude<Rarity, 'unique'>): Item {
  const d = base ? baseDef(base) : rng.pick(bases());
  const min = Math.max(minRarity, d.slot === 'trinket' ? T.items.trinketMinRarity : 0);
  if (rarity) return makeItem(d.base, tier, rarity, rollAffixes(rng, { slot: d.slot, attr: d.attr }, rarity));
  let r = rollRarity(rng, min);
  if (luck > 0 && r !== 'epic' && rng.chance(luck)) r = RARITIES[RARITIES.indexOf(r) + 1];
  return makeItem(d.base, tier, r, rollAffixes(rng, { slot: d.slot, attr: d.attr }, r));
}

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
  it.name = itemName(it);
  return it;
}

export function uniqueDef(it: Item): UniqueDef | undefined { return it.unique ? UNIQUES[it.unique] : undefined; }

/** Raise (or set) an item's level to a tier: base stats and flat affixes follow. */
export function retier(it: Item, tier: number): void {
  const d = baseDef(it.base);
  Object.assign(it, scaledBase(d, tier));
  it.tier = tier;
}

// ---------------- what an item gives ----------------

/** Combat stat mods: base stats, stat affixes (flat or %), special affixes' stats, and a unique's fixed mods. */
export function itemMods(it: Item): Mod[] {
  const out: Mod[] = it.mods.map((m) => ({ ...m }));
  for (const a of it.affixes) {
    const d = AFFIXES[a.k];
    for (const p of affixParts(a, it.tier)) {
      const sp = STAT_PARTS[p.k] as { stat?: StatKey; mult?: boolean };
      if (sp.stat) out.push(sp.mult ? { stat: sp.stat, pct: p.v } : { stat: sp.stat, flat: p.v });
    }
    if (d.mods) out.push(...d.mods(affixValue(a, it.tier)));
  }
  const u = uniqueDef(it);
  if (u?.mods) out.push(...u.mods);
  return out;
}

/** Attribute affixes (Str, Agi, Int, Vit). They count for stats, not for item requirements. */
export function itemAttrs(it: Item): Partial<Record<Attr, number>> {
  const out: Partial<Record<Attr, number>> = {};
  for (const a of it.affixes) for (const p of affixParts(a, it.tier)) {
    const at = (STAT_PARTS[p.k] as { attr?: Attr }).attr;
    if (at) out[at] = (out[at] ?? 0) + p.v;
  }
  return out;
}

/** Combat effects: special affixes' and a unique's. */
export function itemHooks(it: Item): Hooks[] {
  const out: Hooks[] = [];
  for (const a of it.affixes) { const hk = AFFIXES[a.k].hooks; if (hk) out.push(hk(affixValue(a, it.tier), it.attr)); }
  const u = uniqueDef(it)?.hooks;
  if (u) out.push(u);
  return out;
}

// ---------------- prices ----------------

/** Scrap per salvaged item: by rarity, × the item's tier (items-economy.md: Currencies). */
export function scrapValue(it: Item): number { return T.rewards.scrap[it.rarity] * it.tier; }
/**
 * A merchant's ware (items-economy.md → Merchant): at a small chance a unique of the region's theme,
 * else Rare or Epic by the merchant's own rarity weights.
 */
export function rollMerchantItem(rng: Rng, tier: number, theme?: string): Item {
  if (theme && rng.chance(T.merchant.uniqueChance)) {
    const u = rollUnique(rng, tier, theme);
    if (u) return u;
  }
  const w = T.merchant.rarityWeights;
  const rarity = rng.weighted((Object.keys(w) as (keyof typeof w)[]).map((r) => ({ item: r, w: w[r] })));
  return rollItem(rng, tier, 0, undefined, 0, rarity);
}
/** An item's value: by rarity × tier. Buying costs buyShare of it, selling gives sellShare. */
export function itemValue(it: Item): number { return T.merchant.price[it.rarity] * it.tier; }
export function buyPrice(it: Item): number { return Math.round(itemValue(it) * T.merchant.buyShare); }
export function sellPrice(it: Item): number { return Math.max(1, Math.floor(itemValue(it) * T.merchant.sellShare)); }

// ---------------- display ----------------

export const ATTR_FULL = { str: 'Strength', agi: 'Agility', int: 'Intellect' } as const;
const STAT_FULL: Record<string, string> = { magicPower: 'Magic Power', armor: 'Armor', evasion: 'Evasion', wardMax: 'Ward' };
const STAT_LABEL: Record<string, string> = { magicPower: 'magic power', armor: 'armor', evasion: 'evasion', wardMax: 'ward' };

function fmtPct(v: number): string { return `${Math.round(v * 1000) / 10}%`; }

/** A weapon's base damage per second (damage ÷ attack interval), to one decimal. */
function weaponDps(it: Item): string { return (Math.round(((it.dmg ?? 0) / (it.interval ?? 2)) * 10) / 10).toFixed(1); }

/** An affix as one line of text: a hybrid like Armor + Evasion gives both stats, comma-joined. */
export function affixText(a: Affix, tier: number): string {
  const d = AFFIXES[a.k];
  if (d.text) return `${d.special ? `${d.name}: ` : ''}${d.text(affixValue(a, tier))}`;
  const parts = affixParts(a, tier);
  if (a.k === 'allAttrs') return `+${parts[0].v} All Attributes${parts[3].v !== parts[0].v ? ` (+${parts[3].v} Vitality)` : ''}`;
  return parts.map((p) => { const sp = STAT_PARTS[p.k] as { name: string; pct?: boolean }; return `+${sp.pct ? fmtPct(p.v) : p.v} ${sp.name}`; }).join(', ');
}

/** Prefixes first, then suffixes, then a trinket's special affix; each keeps its index on the item (for rerolls). */
export function sortedAffixes(it: Item): { a: Affix; i: number }[] {
  const rank = (a: Affix) => (AFFIXES[a.k].special ? 2 : AFFIXES[a.k].side === 'prefix' ? 0 : 1);
  return it.affixes.map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i);
}

/** One line of text for a dropdown. */
export function describeItem(it: Item): string {
  const parts: string[] = [];
  if (it.rarity !== 'common') parts.push(RARITY_NAME[it.rarity]);
  if (it.dmg !== undefined) parts.push(`${weaponDps(it)} ${it.magic ? 'magic ' : ''}DPS`);
  if (it.hands === 2) parts.push('two-handed');
  if (it.ranged && !it.magic) parts.push('ranged');
  for (const m of it.mods) {
    if (m.stat === 'crit') parts.push(`+${Math.round((m.flat ?? 0) * 100)}% crit`);
    else parts.push(`+${m.flat} ${STAT_LABEL[m.stat] ?? m.stat}`);
  }
  for (const { a } of sortedAffixes(it)) parts.push(affixText(a, it.tier));
  const u = uniqueDef(it);
  if (u) parts.push(u.effect);
  parts.push(`requires ${reqText(itemReqs(it), true)}`);
  return parts.join(' · ');
}

export type LineKind = 'stat' | 'affix' | 'special' | 'unique' | 'trait' | 'req';

/** An item's lines for display: base stats, affixes, a unique's effect, traits, then the requirement. */
export function itemLines(it: Item): { text: string; kind: LineKind; rollTier?: number }[] {
  const out: { text: string; kind: LineKind; rollTier?: number }[] = [];
  if (it.dmg !== undefined) out.push({ kind: 'stat', text: `${weaponDps(it)} ${it.magic ? 'Magic ' : ''}DPS` });
  for (const m of it.mods) {
    if (m.stat === 'crit') out.push({ kind: 'stat', text: `+${Math.round((m.flat ?? 0) * 100)}% Crit Chance` });
    else out.push({ kind: 'stat', text: `+${m.flat} ${STAT_FULL[m.stat] ?? m.stat}` });
  }
  for (const { a } of sortedAffixes(it)) out.push({ kind: AFFIXES[a.k].special ? 'special' : 'affix', text: affixText(a, it.tier), rollTier: affixRollTier(a) });
  const u = uniqueDef(it);
  if (u) out.push({ kind: 'unique', text: u.effect });
  const traits = [it.hands === 2 ? 'Two-handed' : '', it.ranged && !it.magic ? 'Ranged' : ''].filter(Boolean);
  if (traits.length) out.push({ kind: 'trait', text: traits.join(' · ') });
  out.push({ kind: 'req', text: `Requires ${reqText(itemReqs(it))}` });
  return out;
}
