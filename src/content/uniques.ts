// Uniques (items-economy.md → Uniques): hand-made items with fixed affixes and a special effect.
// 0.2 has a small placeholder pool for the Mire (Q2 a); 0.3 adds 3 for the Foundry and 3 for the Crypt (Q5 a);
// 0.4 adds 3 each for the Wildwood, the Sanctum and the Abyss (Q4 a).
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
      onFightStart: (b, u) => b.addBuff(u, { id: 'overclock-coil', mods: [{ stat: 'haste', flat: 0.2 }], t: 10, power: 0.2, label: 'Overclocked' }, u),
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
    effect: 'Each time an enemy falls, restores 15% of max ward, up to the maximum.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.restoreWard(u, 0.15); },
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
  // ---------------- Wildwood ----------------
  {
    id: 'packleaders-pelt', name: "Packleader's Pelt", theme: 'wildwood', base: 'leather',
    affixes: [['agi', 0.7], ['evasion', 0.7]],
    effect: '+4% damage for each other ally still standing.',
    hooks: {
      mods: (b, u) => [{ stat: 'dmgPct', flat: 0.04 * b.partyOf(u).filter((a) => a !== u).length }],
    },
  },
  {
    id: 'thornroot-band', name: 'Thornroot Band', theme: 'wildwood', base: 'ring',
    affixes: [['vit', 0.7], ['regen', 0.6]],
    effect: 'Attackers that hit the wearer take 10% of the damage back.',
    hooks: {
      onHitTaken: (b, u, src, r) => { if (r.dmg > 0 && src.alive && src.side !== u.side) b.loseHp(src, r.dmg * 0.1, u, 'thornroot'); },
    },
  },
  {
    id: 'huntsmans-fang', name: "Huntsman's Fang", theme: 'wildwood', base: 'dagger',
    affixes: [['agi', 0.7], ['critDmg', 0.7]],
    effect: '+30% damage against enemies below 50% HP.',
    hooks: {
      beforeHit: (b, _u, t, o) => { if (b.hpFrac(t) < 0.5) o.pct *= 1.3; },
    },
  },
  // ---------------- Sanctum ----------------
  {
    id: 'censer-of-calm', name: 'Censer of Calm', theme: 'sanctum', base: 'focus',
    affixes: [['int', 0.7], ['magicPower', 0.6]],
    effect: 'Control on the wearer lasts half as long.',
    hooks: { onFightStart: (_b, u) => { u.flags.add('controlHalf'); } },
  },
  {
    id: 'penitents-chain', name: "Penitent's Chain", theme: 'sanctum', base: 'amulet',
    affixes: [['vit', 0.7], ['healDone', 0.7]],
    effect: 'After being stunned or silenced, +25% damage for 4 s.',
    hooks: {
      onTick: (b, u) => {
        const ctl = u.stun > 0 || u.silence > 0;
        if (u.res.chainCtl && !ctl) b.addBuff(u, { id: 'penitents-chain', mods: [{ stat: 'dmgPct', flat: 0.25 }], t: 4, power: 0.25, label: "Penitent's Chain" }, u);
        u.res.chainCtl = ctl ? 1 : 0;
      },
    },
  },
  {
    id: 'arbiters-gavel', name: "Arbiter's Gavel", theme: 'sanctum', base: 'mace',
    affixes: [['str', 0.7], ['armor', 0.6]],
    effect: 'Hits against a stunned or silenced enemy deal +30% damage.',
    hooks: {
      beforeHit: (_b, _u, t, o) => { if (t.stun > 0 || t.silence > 0) o.pct *= 1.3; },
    },
  },
  // ---------------- Abyss ----------------
  {
    id: 'voidglass-lens', name: 'Voidglass Lens', theme: 'abyss', base: 'talisman',
    affixes: [['crit', 0.8], ['accuracy', 0.6]],
    effect: 'Crits give +10% haste for 3 s.',
    hooks: {
      onHit: (b, u, _t, r) => { if (r.crit) b.addBuff(u, { id: 'voidglass', mods: [{ stat: 'haste', flat: 0.1 }], t: 3, power: 0.1, label: 'Voidglass' }, u); },
    },
  },
  {
    id: 'shroud-of-the-unseen', name: 'Shroud of the Unseen', theme: 'abyss', base: 'robes',
    affixes: [['int', 0.7], ['wardMax', 0.7]],
    effect: 'Crits against the wearer do half their extra damage.',
    mods: [{ stat: 'critTaken', flat: -0.25 }],
  },
  {
    id: 'lightless-edge', name: 'Lightless Edge', theme: 'abyss', base: 'sword',
    affixes: [['str', 0.7], ['crit', 0.7]],
    effect: 'Crits inflict Dread (−10% damage dealt for 4 s).',
    hooks: {
      onHit: (b, u, t, r) => { if (r.crit && t.alive && t.side !== u.side) b.dread(t, 0.1, 4, u); },
    },
  },
];

export const UNIQUES: Record<string, UniqueDef> = Object.fromEntries(list.map((u) => [u.id, u]));
