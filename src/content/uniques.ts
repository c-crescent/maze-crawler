// Uniques (items-economy.md → Uniques): hand-made items with 3 fixed generic affixes and an effect, their special affix (2 + 2 in all).
// 6 per theme, 36 in all: 2 Str, 2 Agi and 2 Int each (0.5 sheet 5). Names and text are placeholders until 0.8–0.9.
import { isBasic, type Hooks, type Mod } from '../sim/battle';
import type { AffixKey, AffixSide } from '../sim/items';

export interface UniqueDef {
  id: string;
  name: string;
  /** Region theme whose pool it belongs to. */
  theme: string;
  base: string;
  /** Which side its effect (its special affix) takes; its 3 generic affixes fill the rest to 2 prefixes + 2 suffixes. */
  side: AffixSide;
  /** Fixed generic affixes: key and roll (0–1). They can't be rerolled. */
  affixes: [AffixKey, number][];
  /** The special effect, as shown on the item. */
  effect: string;
  mods?: Mod[];
  hooks?: Hooks;
}

const list: UniqueDef[] = [
  {
    id: 'bogwalker', name: "Bogwalker's Plate", theme: 'mire', base: 'plate',
    side: 'suffix',
    affixes: [['vit', 0.8], ['armor', 0.6], ['maxHp', 0.65]],
    effect: 'Takes 30% less damage over time.',
    mods: [{ stat: 'dotTaken', flat: -0.3 }],
  },
  {
    id: 'leechfang', name: 'Leechfang', theme: 'mire', base: 'dagger',
    side: 'prefix',
    affixes: [['agi', 0.7], ['crit', 0.7], ['physPower', 0.65]],
    effect: 'Basic attacks heal for 10% of the damage they deal.',
    hooks: {
      onHit: (b, u, _t, r, o) => { if (o.tag === 'basic' && r.dmg > 0) b.heal(u, u, r.dmg * 0.1); },
    },
  },
  {
    id: 'drownedbell', name: 'Drowned Bell', theme: 'mire', base: 'amulet',
    side: 'prefix',
    affixes: [['int', 0.7], ['haste', 0.6], ['magicPower', 0.65]],
    effect: 'At the start of each fight, every enemy is slowed by 15% for 6 s.',
    hooks: {
      onFightStart: (b, u) => { for (const e of b.enemies(u)) b.slow(e, 0.15, 6, u, 'drownedbell'); },
    },
  },
  {
    id: 'bogcleaver', name: 'Bogcleaver', theme: 'mire', base: 'greataxe',
    side: 'prefix',
    affixes: [['str', 0.7], ['dmgPct', 0.6], ['dotDuration', 0.65]],
    effect: 'Basic attacks poison the target for 30% of the hit over 4 s.',
    hooks: {
      onHit: (b, u, t, r, o) => { if (isBasic(o) && r.dmg > 0 && t.alive) b.addDot(u, t, { id: 'bogcleaver', total: r.dmg * 0.3, seconds: 4, type: 'magic', label: 'Poison', fixed: true }); },
    },
  },
  {
    id: 'witchbloom-staff', name: 'Witchbloom Staff', theme: 'mire', base: 'staff',
    side: 'suffix',
    affixes: [['int', 0.7], ['magicPower', 0.7], ['dmgPct', 0.65]],
    effect: 'Damage over time the wearer applies lasts 50% longer.',
    mods: [{ stat: 'dotDuration', flat: 0.5 }],
  },
  {
    id: 'leech-charm', name: 'Leech Charm', theme: 'mire', base: 'charm',
    side: 'suffix',
    affixes: [['agi', 0.6], ['maxHp', 0.7], ['evasion', 0.65]],
    effect: 'Crits heal the wearer for 3% of max HP.',
    hooks: { onHit: (b, u, _t, r) => { if (r.crit && r.dmg > 0) b.heal(u, u, b.maxHp(u) * 0.03); } },
  },
  // ---------------- Cinderhall ----------------
  {
    id: 'riveted-bulwark', name: 'Riveted Bulwark', theme: 'foundry', base: 'shield',
    side: 'suffix',
    affixes: [['armor', 0.8], ['vit', 0.6], ['maxHp', 0.65]],
    effect: 'Allies in the front row get +10% armor.',
    hooks: {
      onTick: (b, u) => {
        for (const a of b.frontRow(u.side)) b.addBuff(a, { id: 'riveted-bulwark', mods: [{ stat: 'armor', pct: 0.1 }], t: 0.25, power: 0.1, label: 'Riveted Bulwark' });
      },
    },
  },
  {
    id: 'overclock-coil', name: 'Overclock Coil', theme: 'foundry', base: 'talisman',
    side: 'suffix',
    affixes: [['haste', 0.7], ['dmgPct', 0.6], ['physPower', 0.65]],
    effect: '+20% haste for the first 10 s of each fight.',
    hooks: {
      onFightStart: (b, u) => b.addBuff(u, { id: 'overclock-coil', mods: [{ stat: 'haste', flat: 0.2 }], t: 10, power: 0.2, label: 'Overclocked' }, u),
    },
  },
  {
    id: 'slaghammer', name: 'Slaghammer', theme: 'foundry', base: 'mace',
    side: 'prefix',
    affixes: [['str', 0.7], ['physPower', 0.7], ['haste', 0.65]],
    effect: "Every 4th basic attack can't be evaded and deals +50% damage.",
    hooks: {
      beforeHit: (_b, u, _t, o) => {
        if (o.tag !== 'basic') return;
        u.res.slag = (u.res.slag ?? 0) + 1;
        if (u.res.slag % 4 === 0) { o.canEvade = false; o.pct *= 1.5; }
      },
    },
  },
  {
    id: 'rivetgun', name: 'Rivetgun', theme: 'foundry', base: 'gun',
    side: 'prefix',
    affixes: [['agi', 0.7], ['accuracy', 0.7], ['physPower', 0.65]],
    effect: "Basic attacks ignore 25% of the target's armor.",
    hooks: { beforeHit: (_b, _u, _t, o) => { if (isBasic(o)) o.armorPierce = Math.max(o.armorPierce ?? 0, 0.25); } },
  },
  {
    id: 'arc-focus', name: 'Arc Focus', theme: 'foundry', base: 'focus',
    side: 'prefix',
    affixes: [['int', 0.6], ['dmgPct', 0.7], ['haste', 0.65]],
    effect: 'Magic skill hits jump to a second enemy for 30% of the damage.',
    hooks: {
      onHit: (b, u, t, r, o) => {
        if (!o.isSkill || o.type !== 'magic' || r.dmg <= 0 || t.side === u.side) return;
        const others = b.enemies(u).filter((x) => x !== t && b.targetable(x, u));
        // No hooks on the jump, so it can't jump again; it doesn't roll its own crit.
        if (others.length) b.hit(u, b.rng.pick(others), { pct: o.pct * 0.3, base: o.base, type: 'magic', canEvade: false, noCrit: true, noHooks: true, tag: 'arc-focus' });
      },
    },
  },
  {
    id: 'furnace-heart', name: 'Furnace Heart', theme: 'foundry', base: 'amulet',
    side: 'prefix',
    affixes: [['int', 0.7], ['vit', 0.6], ['magicPower', 0.65]],
    effect: '+1% damage for each second of the fight, up to +25%.',
    hooks: { mods: (b) => [{ stat: 'dmgPct', flat: Math.min(0.25, Math.floor(b.time + 1e-6) * 0.01) }] },
  },
  // ---------------- Hollowmarch ----------------
  {
    id: 'gravewardens-shroud', name: "Gravewarden's Shroud", theme: 'crypt', base: 'robes',
    side: 'suffix',
    affixes: [['int', 0.7], ['wardMax', 0.8], ['wardMaxPct', 0.65]],
    effect: 'Each time an enemy falls, restores 15% of max ward, up to the maximum.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.restoreWard(u, 0.15); },
    },
  },
  {
    id: 'bonecallers-ring', name: "Bonecaller's Ring", theme: 'crypt', base: 'ring',
    side: 'suffix',
    affixes: [['vit', 0.7], ['maxHp', 0.7], ['physPower', 0.65]],
    effect: 'Each time an enemy falls, heals 5% of max HP.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.heal(u, u, b.maxHp(u) * 0.05); },
    },
  },
  {
    id: 'lichbane', name: 'Lichbane', theme: 'crypt', base: 'wand',
    side: 'prefix',
    affixes: [['magicPower', 0.8], ['int', 0.6], ['haste', 0.65]],
    effect: "+50% damage against raised enemies. Enemies it kills can't be raised.",
    hooks: {
      beforeHit: (_b, _u, t, o) => { if (t.flags.has('raised') || t.res.reassembled) o.pct *= 1.5; },
      onKill: (_b, _u, victim) => { victim.flags.add('noRaise'); },
    },
  },
  {
    id: 'deathknights-plate', name: "Deathknight's Plate", theme: 'crypt', base: 'plate',
    side: 'suffix',
    affixes: [['str', 0.6], ['maxHp', 0.8], ['armor', 0.65]],
    effect: 'Once per fight, a blow that would fell the wearer leaves them at 1 HP with a ward worth 20% of max HP.',
    hooks: {
      // Before the death is resolved. HP is set directly: a dying unit can't be healed.
      onDamageTaken: (b, u) => {
        if (u.hp > 0 || u.res.deathknight) return;
        u.res.deathknight = 1;
        u.hp = 1;
        b.addWard(u, b.maxHp(u) * 0.2);
        b.log(`${u.name} refuses to fall.`, 'warn');
      },
    },
  },
  {
    id: 'gravebow', name: 'Gravebow', theme: 'crypt', base: 'bow',
    side: 'prefix',
    affixes: [['agi', 0.7], ['critDmg', 0.6], ['physPower', 0.65]],
    effect: '+25% damage to the back row.',
    hooks: { beforeHit: (_b, u, t, o) => { if (t.side !== u.side && t.row === 'back') o.pct *= 1.25; } },
  },
  {
    id: 'ghoulhide-jerkin', name: 'Ghoulhide Jerkin', theme: 'crypt', base: 'leather',
    side: 'suffix',
    affixes: [['agi', 0.7], ['maxHp', 0.6], ['evasion', 0.65]],
    effect: 'Each time an enemy falls, +20% haste for 4 s.',
    hooks: {
      onAnyDeath: (b, u, victim) => { if (u.alive && victim.side !== u.side) b.addBuff(u, { id: 'ghoulhide', mods: [{ stat: 'haste', flat: 0.2 }], t: 4, power: 0.2, label: 'Ghoulhide' }, u); },
    },
  },
  // ---------------- Greenmaw ----------------
  {
    id: 'packleaders-pelt', name: "Packleader's Pelt", theme: 'wildwood', base: 'leather',
    side: 'prefix',
    affixes: [['agi', 0.7], ['evasion', 0.7], ['crit', 0.65]],
    effect: '+4% damage for each other ally still standing.',
    hooks: {
      mods: (b, u) => [{ stat: 'dmgPct', flat: 0.04 * b.partyOf(u).filter((a) => a !== u).length }],
    },
  },
  {
    id: 'thornroot-band', name: 'Thornroot Band', theme: 'wildwood', base: 'ring',
    side: 'prefix',
    affixes: [['vit', 0.7], ['regen', 0.6], ['maxHp', 0.65]],
    effect: 'Attackers that hit the wearer take 10% of the damage back.',
    hooks: {
      onHitTaken: (b, u, src, r) => { if (r.dmg > 0 && src.alive && src.side !== u.side) b.loseHp(src, r.dmg * 0.1, u, 'thornroot'); },
    },
  },
  {
    id: 'huntsmans-fang', name: "Huntsman's Fang", theme: 'wildwood', base: 'dagger',
    side: 'prefix',
    affixes: [['agi', 0.7], ['critDmg', 0.7], ['physPower', 0.65]],
    effect: '+30% damage against enemies below 50% HP.',
    hooks: {
      beforeHit: (b, _u, t, o) => { if (b.hpFrac(t) < 0.5) o.pct *= 1.3; },
    },
  },
  {
    id: 'ironhide-shield', name: 'Ironhide Shield', theme: 'wildwood', base: 'shield',
    side: 'suffix',
    affixes: [['str', 0.6], ['armor', 0.7], ['maxHp', 0.65]],
    effect: 'Blocks one hit fully every 8 s.',
    hooks: { onFightStart: (_b, u) => { (u.blocks ??= []).push({ every: 8, cd: 0 }); } },
  },
  {
    id: 'thornspeakers-staff', name: "Thornspeaker's Staff", theme: 'wildwood', base: 'staff',
    side: 'suffix',
    affixes: [['int', 0.7], ['healDone', 0.7], ['magicPower', 0.65]],
    effect: "The wearer's healing past full HP becomes ward on whoever was healed, up to 20% of their max HP.",
    hooks: { onFightStart: (_b, u) => { u.flags.add('overhealWard'); } },
  },
  {
    id: 'mossweave-robes', name: 'Mossweave Robes', theme: 'wildwood', base: 'robes',
    side: 'suffix',
    affixes: [['int', 0.6], ['maxHp', 0.7], ['wardMax', 0.65]],
    effect: 'Below 50% HP, heals 1% of max HP per second.',
    hooks: { onTick: (b, u, dt) => { if (b.hpFrac(u) < 0.5) b.heal(u, u, b.maxHp(u) * 0.01 * dt); } },
  },
  // ---------------- Vesperhold ----------------
  {
    id: 'censer-of-calm', name: 'Censer of Calm', theme: 'sanctum', base: 'focus',
    side: 'suffix',
    affixes: [['int', 0.7], ['magicPower', 0.6], ['healDone', 0.65]],
    effect: 'Control on the wearer lasts half as long.',
    hooks: { onFightStart: (_b, u) => { u.flags.add('controlHalf'); } },
  },
  {
    id: 'penitents-chain', name: "Penitent's Chain", theme: 'sanctum', base: 'amulet',
    side: 'prefix',
    affixes: [['vit', 0.7], ['healDone', 0.7], ['mr', 0.65]],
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
    side: 'prefix',
    affixes: [['str', 0.7], ['armor', 0.6], ['haste', 0.65]],
    effect: 'Hits against a stunned or silenced enemy deal +30% damage.',
    hooks: {
      beforeHit: (_b, _u, t, o) => { if (t.stun > 0 || t.silence > 0) o.pct *= 1.3; },
    },
  },
  {
    id: 'executioners-axe', name: "Executioner's Axe", theme: 'sanctum', base: 'greataxe',
    side: 'suffix',
    affixes: [['str', 0.7], ['physPower', 0.7], ['physPowerPct', 0.65]],
    effect: "A kill resets the cooldown of the wearer's longest skill.",
    hooks: {
      onKill: (_b, u) => { u.res.axeReset = 1; },
      // On the next step, after the killing skill's own cooldown was set, so a kill by that skill counts too.
      onTick: (_b, u) => {
        if (!u.res.axeReset) return;
        u.res.axeReset = 0;
        const longest = u.skills.filter((s) => !s.builtIn && s.def.cd).reduce<typeof u.skills[number] | undefined>((a, s) => (!a || s.def.cd! > a.def.cd! ? s : a), undefined);
        if (longest) longest.cd = 0;
      },
    },
  },
  {
    id: 'pilgrims-charm', name: "Pilgrim's Charm", theme: 'sanctum', base: 'charm',
    side: 'suffix',
    affixes: [['evasion', 0.6], ['mr', 0.7], ['maxHp', 0.65]],
    effect: 'Immune to the first control effect of each fight.',
    hooks: { onFightStart: (_b, u) => { u.flags.add('firstControl'); } },
  },
  {
    id: 'inquisitors-pistol', name: 'Vesper', theme: 'sanctum', base: 'gun',
    side: 'prefix',
    affixes: [['agi', 0.7], ['haste', 0.6], ['physPower', 0.65]],
    effect: 'Every 6 s, the next basic attack that hits silences its target for 1.5 s.',
    hooks: {
      onFightStart: (_b, u) => { u.res.inquisitorT = 6; },
      onTick: (_b, u, dt) => { u.res.inquisitorT = Math.max(0, u.res.inquisitorT - dt); },
      onHit: (b, u, t, r, o) => {
        if (!isBasic(o) || r.dmg <= 0 || !t.alive || u.res.inquisitorT > 1e-6) return;
        u.res.inquisitorT = 6;
        b.silenceUnit(t, 1.5, u);
      },
    },
  },
  // ---------------- Nightwell ----------------
  {
    id: 'voidglass-lens', name: 'Voidglass Lens', theme: 'abyss', base: 'talisman',
    side: 'suffix',
    affixes: [['crit', 0.8], ['dmgPct', 0.6], ['physPower', 0.65]],
    effect: 'Crits give +10% haste for 3 s.',
    hooks: {
      onHit: (b, u, _t, r) => { if (r.crit) b.addBuff(u, { id: 'voidglass', mods: [{ stat: 'haste', flat: 0.1 }], t: 3, power: 0.1, label: 'Voidglass' }, u); },
    },
  },
  {
    id: 'shroud-of-the-unseen', name: 'Shroud of the Unseen', theme: 'abyss', base: 'robes',
    side: 'suffix',
    affixes: [['int', 0.7], ['wardMax', 0.7], ['maxHp', 0.65]],
    effect: 'Crits against the wearer do half their extra damage.',
    mods: [{ stat: 'critResist', flat: 0.5 }],
  },
  {
    id: 'lightless-edge', name: 'Lightless Edge', theme: 'abyss', base: 'sword',
    side: 'prefix',
    affixes: [['str', 0.7], ['crit', 0.7], ['physPower', 0.65]],
    effect: 'Crits inflict Dread (−10% damage dealt for 4 s).',
    hooks: {
      onHit: (b, u, t, r) => { if (r.crit && t.alive && t.side !== u.side) b.dread(t, 0.1, 4, u); },
    },
  },
  {
    id: 'abyssal-plate', name: 'Abyssal Plate', theme: 'abyss', base: 'plate',
    side: 'suffix',
    affixes: [['str', 0.7], ['evasion', 0.8], ['armor', 0.65]],
    effect: 'Below 50% HP, +25% evasion rating.',
    hooks: { mods: (b, u) => (b.hpFrac(u) < 0.5 ? [{ stat: 'evasion', pct: 0.25 }] : undefined) },
  },
  {
    id: 'starless-bow', name: 'Starless Bow', theme: 'abyss', base: 'bow',
    side: 'prefix',
    affixes: [['agi', 0.7], ['crit', 0.6], ['physPower', 0.65]],
    effect: "Basic attacks can't be evaded.",
    hooks: { beforeHit: (_b, _u, _t, o) => { if (isBasic(o)) o.canEvade = false; } },
  },
  {
    id: 'hungering-staff', name: 'Hungering Staff', theme: 'abyss', base: 'staff',
    side: 'prefix',
    affixes: [['int', 0.7], ['critDmg', 0.6], ['magicPower', 0.65]],
    effect: 'Each kill gives +5% magic power until the fight ends, up to 5 times.',
    hooks: {
      onKill: (_b, u) => { u.res.hungering = Math.min(5, (u.res.hungering ?? 0) + 1); },
      mods: (_b, u) => (u.res.hungering ? [{ stat: 'magicPower', pct: 0.05 * u.res.hungering }] : undefined),
    },
  },
];

export const UNIQUES: Record<string, UniqueDef> = Object.fromEntries(list.map((u) => [u.id, u]));
