// Uniques (items-economy.md → Uniques): hand-made items with fixed affixes and a special effect.
// 0.2 has a small placeholder pool for the Mire only (Q2 a), so the system can be tested.
// The full pools for every theme come in 0.5; names and text are placeholders until 0.8–0.9.
import type { Hooks, Mod } from '../sim/battle';
import type { AffixKey } from '../sim/items';

export interface UniqueDef {
  id: string;
  name: string;
  /** Region theme whose pool it belongs to. */
  theme: string;
  base: string;
  /** Fixed affixes: key and roll (0–1). They can't be rerolled. */
  affixes: [AffixKey, number][];
  /** The special effect, as shown on the item. */
  effect: string;
  mods?: Mod[];
  hooks?: Hooks;
}

const list: UniqueDef[] = [
  {
    id: 'bogwalker', name: "Bogwalker's Plate", theme: 'mire', base: 'plate',
    affixes: [['vit', 0.8], ['armor', 0.6]],
    effect: 'Takes 30% less damage over time.',
    mods: [{ stat: 'dotTaken', flat: -0.3 }],
  },
  {
    id: 'leechfang', name: 'Leechfang', theme: 'mire', base: 'dagger',
    affixes: [['agi', 0.7], ['crit', 0.7]],
    effect: 'Basic attacks heal for 10% of the damage they deal.',
    hooks: {
      onHit: (b, u, _t, r, o) => { if (o.tag === 'basic' && r.dmg > 0) b.heal(u, u, r.dmg * 0.1); },
    },
  },
  {
    id: 'drownedbell', name: 'Drowned Bell', theme: 'mire', base: 'amulet',
    affixes: [['int', 0.7], ['haste', 0.6]],
    effect: 'At the start of each fight, every enemy is slowed by 15% for 6 s.',
    hooks: {
      onFightStart: (b, u) => { for (const e of b.enemies(u)) b.slow(e, 0.15, 6, u, 'drownedbell'); },
    },
  },
];

export const UNIQUES: Record<string, UniqueDef> = Object.fromEntries(list.map((u) => [u.id, u]));
