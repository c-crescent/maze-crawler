// Gear (items-economy.md: Weapons and base stats). 0.1 has Common items only:
// rarity, affixes, uniques and the Forge come in 0.2.
import type { Mod } from './battle';
import { depthFactor } from './formulas';
import type { Rng } from './rng';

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

export const BASES: BaseDef[] = [
  { base: 'sword', name: 'Sword', slot: 'main', attr: 'str', hands: 1, dmg: 10, interval: 2.0, mods: [] },
  { base: 'mace', name: 'Mace', slot: 'main', attr: 'str', hands: 1, dmg: 12, interval: 2.2, mods: [] },
  { base: 'greataxe', name: 'Greataxe', slot: 'main', attr: 'str', hands: 2, dmg: 18, interval: 2.6, mods: [] },
  { base: 'dagger', name: 'Dagger', slot: 'main', attr: 'agi', hands: 1, dmg: 7, interval: 1.5, mods: [] },
  { base: 'gun', name: 'Gun', slot: 'main', attr: 'agi', hands: 1, dmg: 8, interval: 2.0, ranged: true, mods: [] },
  { base: 'bow', name: 'Bow', slot: 'main', attr: 'agi', hands: 2, dmg: 14, interval: 2.4, ranged: true, mods: [] },
  { base: 'wand', name: 'Wand', slot: 'main', attr: 'int', hands: 1, dmg: 4, interval: 2.0, ranged: true, magic: true, mods: [{ stat: 'magicPower', flat: 8 }] },
  { base: 'staff', name: 'Staff', slot: 'main', attr: 'int', hands: 2, dmg: 6, interval: 2.4, ranged: true, magic: true, mods: [{ stat: 'magicPower', flat: 15 }] },
  { base: 'shield', name: 'Shield', slot: 'off', attr: 'str', hands: 1, mods: [{ stat: 'armor', flat: 15 }] },
  { base: 'focus', name: 'Focus', slot: 'off', attr: 'int', hands: 1, mods: [{ stat: 'magicPower', flat: 8 }] },
  { base: 'charm', name: 'Charm', slot: 'off', attr: 'agi', hands: 1, mods: [{ stat: 'crit', flat: 0.03 }] },
  { base: 'plate', name: 'Plate', slot: 'armor', attr: 'str', hands: 1, mods: [{ stat: 'armor', flat: 20 }] },
  { base: 'leather', name: 'Leather', slot: 'armor', attr: 'agi', hands: 1, mods: [{ stat: 'armor', flat: 8 }, { stat: 'evasion', flat: 10 }] },
  { base: 'robes', name: 'Robes', slot: 'armor', attr: 'int', hands: 1, mods: [{ stat: 'armor', flat: 3 }, { stat: 'wardMax', flat: 15 }] },
];

/** Attribute requirement: flat, tier doesn't matter. Rarity adds to it from 0.2. */
export const ITEM_REQ_BASE = 10;
export const ITEM_REQ_RARITY = { common: 0, uncommon: 0, rare: 5, epic: 10 } as const;

let itemSeq = 1;
export function setItemSeq(n: number): void { itemSeq = Math.max(itemSeq, n); }
export function currentItemSeq(): number { return itemSeq; }

/** Base stats scale with the item level's depth factor. Crit chance on charms doesn't. */
export function makeItem(base: string, tier: number): Item {
  const d = BASES.find((b) => b.base === base);
  if (!d) throw new Error(`unknown item base ${base}`);
  const f = depthFactor(tier);
  return {
    id: itemSeq++,
    name: tier > 1 ? `${d.name} (tier ${tier})` : d.name,
    base: d.base, slot: d.slot, attr: d.attr, tier, hands: d.hands,
    dmg: d.dmg !== undefined ? Math.round(d.dmg * f) : undefined,
    interval: d.interval, ranged: d.ranged, magic: d.magic,
    mods: d.mods.map((m) => (m.stat === 'crit' ? { ...m } : { ...m, flat: Math.round((m.flat ?? 0) * f) })),
    // Requirement (DX d): 10 in the item's attribute; rarity adds +5 for Rare, +10 for Epic (0.2).
    req: ITEM_REQ_BASE,
    rarity: 'common',
  };
}

export function randomItem(rng: Rng, tier: number): Item {
  return makeItem(rng.pick(BASES).base, tier);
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
  parts.push(`needs ${it.req} ${it.attr.toUpperCase()}`);
  return parts.join(' · ');
}

const STAT_LABEL: Record<string, string> = {
  magicPower: 'magic power', armor: 'armor', evasion: 'evasion', wardMax: 'ward',
};
