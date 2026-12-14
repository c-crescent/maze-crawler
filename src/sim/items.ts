// Gear (items-economy.md: Weapons and base stats). 0.1 has Common items only:
// rarity, affixes, uniques and the Forge come in 0.2.
import type { Mod } from './battle';
import type { Rng } from './rng';
import { TUNING as T } from './tuning';

export type Attr = 'str' | 'agi' | 'int' | 'vit';
export type Slot = 'main' | 'off' | 'armor' | 'trinket';

export interface Item {
  id: number;
  name: string;
  base: string;
  slot: Slot;
  attr: Exclude<Attr, 'vit'>;
  tier: number;
  hands: 1 | 2;
  dmg?: number;
  interval?: number;
  ranged?: boolean;
  magic?: boolean;
  mods: Mod[];
  req: number; // minimum of `attr`
  rarity: 'common';
}

interface BaseDef {
  base: string; name: string; slot: Slot; attr: Item['attr']; hands: 1 | 2;
  dmg?: number; interval?: number; ranged?: boolean; magic?: boolean; mods: Mod[];
}

/** Item bases (items-economy.md), kept in tuning.ts. */
export function bases(): BaseDef[] { return T.items.bases as BaseDef[]; }

let itemSeq = 1;
export function setItemSeq(n: number): void { itemSeq = Math.max(itemSeq, n); }
export function currentItemSeq(): number { return itemSeq; }

/** Base stats scale with the item level's depth factor. Crit chance on charms doesn't. */
export function makeItem(base: string, tier: number): Item {
  const d = bases().find((b) => b.base === base);
  if (!d) throw new Error(`unknown item base ${base}`);
  // FA b: gear grows +50% of base per tier, half the enemies' step.
  const f = 1 + T.scaling.tierStep * T.items.tierGrowth * (tier - 1);
  return {
    id: itemSeq++,
    name: tier > 1 ? `${d.name} (tier ${tier})` : d.name,
    base: d.base, slot: d.slot, attr: d.attr, tier, hands: d.hands,
    dmg: d.dmg !== undefined ? Math.round(d.dmg * f) : undefined,
    interval: d.interval, ranged: d.ranged, magic: d.magic,
    mods: d.mods.map((m) => (m.stat === 'crit' ? { ...m } : { ...m, flat: Math.round((m.flat ?? 0) * f) })),
    // Requirement (DX d): 10 in the item's attribute; rarity adds +5 for Rare, +10 for Epic (0.2).
    req: T.items.reqBase + T.items.reqRarity.common,
    rarity: 'common',
  };
}

export function randomItem(rng: Rng, tier: number): Item {
  return makeItem(rng.pick(bases()).base, tier);
}

export function describeItem(it: Item): string {
  const parts: string[] = [];
  if (it.dmg !== undefined) parts.push(`${it.dmg} ${it.magic ? 'magic' : ''} dmg / ${it.interval}s`.replace('  ', ' '));
  if (it.hands === 2) parts.push('two-handed');
  if (it.ranged && !it.magic) parts.push('ranged');
  for (const m of it.mods) {
    if (m.stat === 'crit') parts.push(`+${Math.round((m.flat ?? 0) * 100)}% crit`);
    else parts.push(`+${m.flat} ${STAT_LABEL[m.stat] ?? m.stat}`);
  }
  parts.push(`requires ${it.req} ${it.attr.toUpperCase()}`);
  return parts.join(' · ');
}

export const ATTR_FULL = { str: 'Strength', agi: 'Agility', int: 'Intellect' } as const;
const STAT_FULL: Record<string, string> = { magicPower: 'Magic Power', armor: 'Armor', evasion: 'Evasion', wardMax: 'Ward' };

/** An item's lines for display, one per stat (affix), then traits, then the requirement. */
export function itemLines(it: Item): { text: string; kind: 'stat' | 'trait' | 'req' }[] {
  const out: { text: string; kind: 'stat' | 'trait' | 'req' }[] = [];
  if (it.dmg !== undefined) out.push({ kind: 'stat', text: `${it.dmg} ${it.magic ? 'Magic Damage' : 'Damage'} every ${it.interval} s` });
  for (const m of it.mods) {
    if (m.stat === 'crit') out.push({ kind: 'stat', text: `+${Math.round((m.flat ?? 0) * 100)}% Crit Chance` });
    else out.push({ kind: 'stat', text: `+${m.flat} ${STAT_FULL[m.stat] ?? m.stat}` });
  }
  const traits = [it.hands === 2 ? 'Two-handed' : '', it.ranged && !it.magic ? 'Ranged' : ''].filter(Boolean);
  if (traits.length) out.push({ kind: 'trait', text: traits.join(' · ') });
  out.push({ kind: 'req', text: `Requires ${it.req} ${ATTR_FULL[it.attr]}` });
  return out;
}

const STAT_LABEL: Record<string, string> = {
  magicPower: 'magic power', armor: 'armor', evasion: 'evasion', wardMax: 'ward',
};
