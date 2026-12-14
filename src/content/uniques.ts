// Uniques (items-economy.md → Uniques): hand-made items with fixed affixes and a special effect.
// 0.2 has a small placeholder pool for the Mire (Q2 a); 0.3 adds 3 for the Foundry and 3 for the Crypt (Q5 a).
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
  // ---------------- Foundry ----------------
  {
    id: 'riveted-bulwark', name: 'Riveted Bulwark', theme: 'foundry', base: 'shield',
    affixes: [['armor', 0.8], ['vit', 0.6]],
    effect: 'Allies in the front row get +10% armor.',
    hooks: {
      onTick: (b, u) => {
        for (const a of b.frontRow(u.side)) b.addBuff(a, { id: 'riveted-bulwark', mods: [{ stat: 'armor', pct: 0.1 }], t: 0.25, power: 0.1, label: 'Riveted Bulwark' });
      },
    },
  },
  {
    id: 'overclock-coil', name: 'Overclock Coil', theme: 'foundry', base: 'talisman',
    affixes: [['haste', 0.7], ['crit', 0.6]],
    effect: '+20% haste for the first 10 s of each fight.',
    hooks: {
      onFightStart: (b, u) => b.addBuff(u, { id: 'overclock-coil', mods: [{ stat: 'haste', flat: 0.2 }], t: 10, power: 0.2, label: 'Overclocked' }),
    },
  },
  {
    id: 'slaghammer', name: 'Slaghammer', theme: 'foundry', base: 'mace',
    affixes: [['str', 0.7], ['physPower', 0.7]],
    effect: "Every 4th basic attack can't be evaded and deals +50% damage.",
    hooks: {
      beforeHit: (_b, u, _t, o) => {
        if (o.tag !== 'basic') return;
        u.res.slag = (u.res.slag ?? 0) + 1;
        if (u.res.slag % 4 === 0) { o.canEvade = false; o.pct *= 1.5; }
      },
    },
  },
  // ---------------- Crypt ----------------
  {
    id: 'gravewardens-shroud', name: "Gravewarden's Shroud", theme: 'crypt', base: 'robes',
    affixes: [['int', 0.7], ['wardMax', 0.8]],
    effect: 'Each time an enemy falls, restores 15% of max ward.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.addWard(u, b.stat(u, 'wardMax') * 0.15); },
    },
  },
  {
    id: 'bonecallers-ring', name: "Bonecaller's Ring", theme: 'crypt', base: 'ring',
    affixes: [['vit', 0.7], ['regen', 0.7]],
    effect: 'Each time an enemy falls, heals 5% of max HP.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.heal(u, u, b.maxHp(u) * 0.05); },
    },
  },
  {
    id: 'lichbane', name: 'Lichbane', theme: 'crypt', base: 'wand',
    affixes: [['magicPower', 0.8], ['int', 0.6]],
    effect: "+50% damage against raised enemies. Enemies it kills can't be raised.",
    hooks: {
      beforeHit: (_b, _u, t, o) => { if (t.flags.has('raised') || t.res.reassembled) o.pct *= 1.5; },
      onKill: (_b, _u, victim) => { victim.flags.add('noRaise'); },
    },
  },
];

export const UNIQUES: Record<string, UniqueDef> = Object.fromEntries(list.map((u) => [u.id, u]));
