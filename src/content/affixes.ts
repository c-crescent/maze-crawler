// Affixes (affix-plan.md): a generic pool of 25 prefixes and 25 suffixes that rolls on all random gear, and a
// special pool of 13 + 13 effects that rolls only on trinkets (as their first affix). Sizes are in tuning.ts.
import type { Battle, Hooks, Mod, StatKey, Unit } from '../sim/battle';

export type AffixSide = 'prefix' | 'suffix';
export type Fit = 'str' | 'agi' | 'int';

/** What one size key in T.items.affixes is: an attribute or a combat stat, and how it grows with tier. */
export interface StatPart {
  name: string;
  attr?: 'str' | 'agi' | 'int' | 'vit';
  stat?: StatKey;
  /** A multiplier (Mod.pct): "+15% Armor" multiplies all the wearer's armor. */
  mult?: boolean;
  /** Shown as a percentage. */
  pct?: boolean;
  /** flat: × gear factor (+50% a tier); hp: half that; pct: +20% a tier; none: fixed. */
  grow: 'flat' | 'hp' | 'pct' | 'none';
}

/** The pure stats generic affixes are made of. Keys are size keys in T.items.affixes. */
export const STAT_PARTS = {
  str: { name: 'Strength', attr: 'str', grow: 'flat' },
  agi: { name: 'Agility', attr: 'agi', grow: 'flat' },
  int: { name: 'Intellect', attr: 'int', grow: 'flat' },
  vit: { name: 'Vitality', attr: 'vit', grow: 'hp' },
  physPower: { name: 'Physical Power', stat: 'physPower', grow: 'flat' },
  magicPower: { name: 'Magic Power', stat: 'magicPower', grow: 'flat' },
  physPowerPct: { name: 'Physical Power', stat: 'physPower', mult: true, pct: true, grow: 'pct' },
  magicPowerPct: { name: 'Magic Power', stat: 'magicPower', mult: true, pct: true, grow: 'pct' },
  dmgPct: { name: 'Damage', stat: 'dmgPct', pct: true, grow: 'pct' },
  mrPierce: { name: 'Magic Pierce', stat: 'mrPierce', pct: true, grow: 'none' },
  maxHp: { name: 'Max HP', stat: 'maxHp', grow: 'hp' },
  maxHpPct: { name: 'Max HP', stat: 'maxHp', mult: true, pct: true, grow: 'none' },
  armor: { name: 'Armor', stat: 'armor', grow: 'flat' },
  armorPct: { name: 'Armor', stat: 'armor', mult: true, pct: true, grow: 'pct' },
  evasion: { name: 'Evasion', stat: 'evasion', grow: 'flat' },
  evasionPct: { name: 'Evasion', stat: 'evasion', mult: true, pct: true, grow: 'pct' },
  wardMax: { name: 'Ward', stat: 'wardMax', grow: 'flat' },
  wardMaxPct: { name: 'Ward', stat: 'wardMax', mult: true, pct: true, grow: 'pct' },
  healDone: { name: 'Healing Done', stat: 'healDone', pct: true, grow: 'pct' },
  dmgReduce: { name: 'Damage Reduction', stat: 'dmgReduce', pct: true, grow: 'none' },
  crit: { name: 'Crit Chance', stat: 'crit', pct: true, grow: 'pct' },
  critDmg: { name: 'Crit Damage', stat: 'critDmg', pct: true, grow: 'pct' },
  haste: { name: 'Haste', stat: 'haste', pct: true, grow: 'none' },
  accuracy: { name: 'Accuracy', stat: 'accuracy', grow: 'flat' },
  mr: { name: 'Magic Resistance', stat: 'mr', grow: 'flat' },
  regen: { name: 'Regen', stat: 'regen', pct: true, grow: 'pct' },
  healRecv: { name: 'Healing Received', stat: 'healRecv', pct: true, grow: 'pct' },
  buffDuration: { name: 'Effect Duration', stat: 'buffDuration', pct: true, grow: 'none' },
  dotDuration: { name: 'Lingering', stat: 'dotDuration', pct: true, grow: 'none' },
  critResist: { name: 'Crit Resistance', stat: 'critResist', pct: true, grow: 'none' },
  dotTaken: { name: 'Damage over Time Taken', stat: 'dotTaken', pct: true, grow: 'none' },
} satisfies Record<string, StatPart>;
export type StatPartKey = keyof typeof STAT_PARTS;

export interface AffixDef {
  name: string;
  side: AffixSide;
  /** Special pool: trinkets only, fixed size (no tier growth), an effect rather than a stat. */
  special?: boolean;
  /** Generic: the stats it gives. A hybrid has two or more, each at T.items.hybridShare of its size unless `share` says. */
  parts?: { k: StatPartKey; share?: number }[];
  hybrid?: boolean;
  /** Slot weights: main hand, offhand, armor, trinket (0–3). */
  w?: [number, number, number, number];
  /** Attributes it suits; empty = any. */
  fits: Fit[];
  /** Only on trinkets (All Attributes). */
  trinketOnly?: boolean;
  /** Doesn't roll a size (Foresight, Glass Edge's cost, First Blood). */
  fixed?: boolean;
  /** Added up across the party, to T.items.partyCaps. Read by the game, not in fights. */
  party?: boolean;
  /** How it reads on an item; v is its size. */
  text?: (v: number) => string;
  /** Combat stats it gives (specials). */
  mods?: (v: number) => Mod[];
  /** Combat effects (specials). `attr` is the item's base attribute. */
  hooks?: (v: number, attr: Fit) => Hooks;
}

const pc = (v: number) => `${Math.round(v * 1000) / 10}%`;
const g = (k: StatPartKey): AffixDef['parts'] => [{ k, share: 1 }];
const h = (...ks: StatPartKey[]): AffixDef['parts'] => ks.map((k) => ({ k }));

/** An aura on the wearer's row, refreshed every step (like Riveted Bulwark). */
function rowAura(id: string, label: string, mods: (v: number) => Mod[]) {
  return (v: number): Hooks => ({
    onTick: (b: Battle, u: Unit) => {
      const row = b.effectiveRow(u);
      for (const a of b.side(u.side)) if (b.effectiveRow(a) === row) b.addBuff(a, { id, mods: mods(v), t: 0.25, power: v, label });
    },
  });
}

export const AFFIXES = {
  // ---------------- generic prefixes (P1–P25) ----------------
  physPower: { name: 'Physical Power', side: 'prefix', parts: g('physPower'), w: [3, 1, 1, 2], fits: ['str', 'agi'] },
  magicPower: { name: 'Magic Power', side: 'prefix', parts: g('magicPower'), w: [3, 2, 1, 2], fits: ['int'] },
  physPowerPct: { name: '% Physical Power', side: 'prefix', parts: g('physPowerPct'), w: [2, 1, 0, 1], fits: ['str', 'agi'] },
  magicPowerPct: { name: '% Magic Power', side: 'prefix', parts: g('magicPowerPct'), w: [2, 2, 0, 1], fits: ['int'] },
  dmgPct: { name: 'Damage', side: 'prefix', parts: g('dmgPct'), w: [2, 1, 1, 2], fits: [] },
  mrPierce: { name: 'Magic Pierce', side: 'prefix', parts: g('mrPierce'), w: [2, 1, 0, 1], fits: ['int'], text: (v) => `Ignores ${pc(v)} of the target's magic resistance` },
  maxHp: { name: 'Max HP', side: 'prefix', parts: g('maxHp'), w: [0, 2, 3, 2], fits: [] },
  maxHpPct: { name: '% Max HP', side: 'prefix', parts: g('maxHpPct'), w: [0, 1, 2, 1], fits: ['str'] },
  armor: { name: 'Armor', side: 'prefix', parts: g('armor'), w: [0, 2, 3, 1], fits: ['str'] },
  armorPct: { name: '% Armor', side: 'prefix', parts: g('armorPct'), w: [0, 2, 2, 0], fits: ['str'] },
  evasion: { name: 'Evasion', side: 'prefix', parts: g('evasion'), w: [0, 2, 3, 1], fits: ['agi'] },
  evasionPct: { name: '% Evasion', side: 'prefix', parts: g('evasionPct'), w: [0, 1, 2, 0], fits: ['agi'] },
  wardMax: { name: 'Ward', side: 'prefix', parts: g('wardMax'), w: [0, 2, 3, 1], fits: ['int'] },
  wardMaxPct: { name: '% Ward', side: 'prefix', parts: g('wardMaxPct'), w: [0, 2, 2, 0], fits: ['int'] },
  healDone: { name: 'Healing Done', side: 'prefix', parts: g('healDone'), w: [1, 2, 1, 2], fits: ['int'] },
  dmgReduce: { name: 'Damage Reduction', side: 'prefix', parts: g('dmgReduce'), w: [0, 2, 2, 0], fits: ['str'], text: (v) => `Takes ${pc(v)} less damage` },
  physAcc: { name: 'Physical Power + Accuracy', side: 'prefix', hybrid: true, parts: h('physPower', 'accuracy'), w: [3, 1, 0, 1], fits: ['str', 'agi'] },
  magicWard: { name: 'Magic Power + Ward', side: 'prefix', hybrid: true, parts: h('magicPower', 'wardMax'), w: [2, 2, 1, 1], fits: ['int'] },
  hpArmor: { name: 'Max HP + Armor', side: 'prefix', hybrid: true, parts: h('maxHp', 'armor'), w: [0, 2, 3, 0], fits: ['str'] },
  armorEvasion: { name: 'Armor + Evasion', side: 'prefix', hybrid: true, parts: h('armor', 'evasion'), w: [0, 1, 2, 0], fits: ['str', 'agi'] },
  evasionHp: { name: 'Evasion + Max HP', side: 'prefix', hybrid: true, parts: h('evasion', 'maxHp'), w: [0, 1, 2, 1], fits: ['agi'] },
  wardHp: { name: 'Ward + Max HP', side: 'prefix', hybrid: true, parts: h('wardMax', 'maxHp'), w: [0, 1, 2, 1], fits: ['int'] },
  magicHeal: { name: 'Magic Power + Healing Done', side: 'prefix', hybrid: true, parts: h('magicPower', 'healDone'), w: [2, 2, 0, 1], fits: ['int'] },
  armorMr: { name: 'Armor + Magic Resistance', side: 'prefix', hybrid: true, parts: h('armor', 'mr'), w: [0, 2, 2, 0], fits: ['str'] },
  physHp: { name: 'Physical Power + Max HP', side: 'prefix', hybrid: true, parts: h('physPower', 'maxHp'), w: [2, 1, 1, 1], fits: ['str'] },

  // ---------------- generic suffixes (S1–S25) ----------------
  str: { name: 'Strength', side: 'suffix', parts: g('str'), w: [1, 1, 1, 3], fits: ['str'] },
  agi: { name: 'Agility', side: 'suffix', parts: g('agi'), w: [1, 1, 1, 3], fits: ['agi'] },
  int: { name: 'Intellect', side: 'suffix', parts: g('int'), w: [1, 1, 1, 3], fits: ['int'] },
  vit: { name: 'Vitality', side: 'suffix', parts: g('vit'), w: [0, 1, 2, 3], fits: [] },
  crit: { name: 'Crit Chance', side: 'suffix', parts: g('crit'), w: [2, 1, 0, 2], fits: ['agi'] },
  critDmg: { name: 'Crit Damage', side: 'suffix', parts: g('critDmg'), w: [2, 1, 0, 2], fits: ['agi'] },
  haste: { name: 'Haste', side: 'suffix', parts: g('haste'), w: [2, 1, 1, 2], fits: [] },
  accuracy: { name: 'Accuracy', side: 'suffix', parts: g('accuracy'), w: [2, 1, 0, 1], fits: ['agi'] },
  mr: { name: 'Magic Resistance', side: 'suffix', parts: g('mr'), w: [0, 2, 3, 2], fits: [] },
  regen: { name: 'Regen', side: 'suffix', parts: g('regen'), w: [0, 1, 2, 2], fits: [] },
  healRecv: { name: 'Healing Received', side: 'suffix', parts: g('healRecv'), w: [0, 1, 2, 2], fits: [] },
  buffDuration: { name: 'Effect Duration', side: 'suffix', parts: g('buffDuration'), w: [1, 2, 0, 2], fits: ['int'], text: (v) => `Timed effects the wearer applies last ${pc(v)} longer` },
  dotDuration: { name: 'Lingering', side: 'suffix', parts: g('dotDuration'), w: [2, 1, 0, 1], fits: [], text: (v) => `Damage over time the wearer applies lasts ${pc(v)} longer` },
  critResist: { name: 'Crit Resistance', side: 'suffix', parts: g('critResist'), w: [0, 2, 2, 1], fits: ['str'], text: (v) => `Crits against the wearer do ${pc(v)} less extra damage` },
  dotTaken: { name: 'Hardy', side: 'suffix', parts: g('dotTaken'), w: [0, 1, 2, 1], fits: [], text: (v) => `Takes ${pc(-v)} less damage over time` },
  strAgi: { name: 'Strength + Agility', side: 'suffix', hybrid: true, parts: h('str', 'agi'), w: [1, 1, 1, 2], fits: ['str', 'agi'] },
  strInt: { name: 'Strength + Intellect', side: 'suffix', hybrid: true, parts: h('str', 'int'), w: [1, 1, 1, 2], fits: ['str', 'int'] },
  agiInt: { name: 'Agility + Intellect', side: 'suffix', hybrid: true, parts: h('agi', 'int'), w: [1, 1, 1, 2], fits: ['agi', 'int'] },
  strVit: { name: 'Strength + Vitality', side: 'suffix', hybrid: true, parts: h('str', 'vit'), w: [1, 1, 2, 2], fits: ['str'] },
  agiVit: { name: 'Agility + Vitality', side: 'suffix', hybrid: true, parts: h('agi', 'vit'), w: [1, 1, 2, 2], fits: ['agi'] },
  intVit: { name: 'Intellect + Vitality', side: 'suffix', hybrid: true, parts: h('int', 'vit'), w: [1, 1, 2, 2], fits: ['int'] },
  allAttrs: {
    name: 'All Attributes', side: 'suffix', hybrid: true, trinketOnly: true, w: [0, 0, 0, 1], fits: [],
    parts: [{ k: 'str', share: 0.5 }, { k: 'agi', share: 0.5 }, { k: 'int', share: 0.5 }, { k: 'vit', share: 1 }],
  },
  critCritDmg: { name: 'Crit Chance + Crit Damage', side: 'suffix', hybrid: true, parts: h('crit', 'critDmg'), w: [2, 1, 0, 1], fits: ['agi'] },
  critAcc: { name: 'Crit Chance + Accuracy', side: 'suffix', hybrid: true, parts: h('crit', 'accuracy'), w: [2, 1, 0, 1], fits: ['agi'] },
  mrRegen: { name: 'Magic Resistance + Regen', side: 'suffix', hybrid: true, parts: h('mr', 'regen'), w: [0, 1, 2, 1], fits: [] },

  // ---------------- special prefixes: fighting ----------------
  openingStrike: {
    name: 'Opening Strike', side: 'prefix', special: true, fits: [],
    text: (v) => `+${pc(v)} damage for the first 5 s of each fight`,
    hooks: (v) => ({ onFightStart: (b, u) => b.addBuff(u, { id: 'opening-strike', mods: [{ stat: 'dmgPct', flat: v }], t: 5, power: v, label: 'Opening Strike' }) }),
  },
  bloodied: {
    name: 'Bloodied', side: 'prefix', special: true, fits: [],
    text: (v) => `Below 50% HP, +${pc(v)} damage`,
    hooks: (v) => ({ mods: (b, u) => (b.hpFrac(u) < 0.5 ? [{ stat: 'dmgPct', flat: v }] : undefined) }),
  },
  unscathed: {
    name: 'Unscathed', side: 'prefix', special: true, fits: [],
    text: (v) => `Above 90% HP, +${pc(v)} damage`,
    hooks: (v) => ({ mods: (b, u) => (b.hpFrac(u) > 0.9 ? [{ stat: 'dmgPct', flat: v }] : undefined) }),
  },
  leeching: {
    name: 'Leeching', side: 'prefix', special: true, fits: [],
    text: (v) => `Heals ${pc(v)} of all damage the wearer deals`,
    hooks: (v) => ({ onAnyDamage: (b, u, tgt, dmg, src) => { if (src === u && u.alive && tgt.side !== u.side && dmg > 0) b.heal(u, u, dmg * v); } }),
  },
  mighty: {
    name: 'Mighty', side: 'prefix', special: true, fits: [],
    text: (v) => `+${pc(v)} damage per 10 points of the item's attribute, up to +20%`,
    hooks: (v, attr) => ({ mods: (_b, u) => [{ stat: 'dmgPct', flat: Math.min(0.2, v * Math.floor((u.res[attr] ?? 0) / 10)) }] }),
  },
  lacerating: {
    name: 'Lacerating', side: 'prefix', special: true, fits: [],
    text: (v) => `Crits make the target bleed for ${pc(v)} of the hit over 4 s`,
    hooks: (v) => ({
      onHit: (b, u, t, r) => { if (r.crit && r.dmg > 0 && t.alive && t.side !== u.side) b.setDot(u, t, { id: 'lacerating', total: r.dmg * v, seconds: 4, type: 'phys', label: 'Bleed', fixed: true }); },
    }),
  },
  echo: {
    name: 'Echo', side: 'prefix', special: true, fits: [],
    text: (v) => `Every 10 s, the wearer's next skill deals +${pc(v)} damage`,
    hooks: (v) => ({
      onFightStart: (_b, u) => { u.res.echoT = 10; },
      onTick: (_b, u, dt) => { u.res.echoT = Math.max(0, (u.res.echoT ?? 10) - dt); },
      beforeHit: (_b, u, t, o) => { if (o.isSkill && t.side !== u.side && (u.res.echoT ?? 1) <= 1e-6) o.pct *= 1 + v; },
      onSkill: (_b, u) => { if ((u.res.echoT ?? 1) <= 1e-6) u.res.echoT = 10; },
    }),
  },
  momentum: {
    name: 'Momentum', side: 'prefix', special: true, fits: [],
    text: (v) => `Each skill used gives +${pc(v)} damage until the fight ends, up to 5 times`,
    hooks: (v) => ({
      onSkill: (_b, u) => { u.res.momentum = Math.min(5, (u.res.momentum ?? 0) + 1); },
      mods: (_b, u) => (u.res.momentum ? [{ stat: 'dmgPct', flat: v * u.res.momentum }] : undefined),
    }),
  },
  rallying: {
    name: 'Rallying', side: 'prefix', special: true, fits: [],
    text: (v) => `Allies in the wearer's row get +${pc(v)} damage`,
    hooks: rowAura('rallying', 'Rallying', (v) => [{ stat: 'dmgPct', flat: v }]),
  },
  sundering: {
    name: 'Sundering', side: 'prefix', special: true, fits: [],
    text: (v) => `Hits lower the target's armor by ${pc(v)} for 5 s, up to 5 times`,
    hooks: (v) => ({
      onHit: (b, u, t, r) => {
        if (r.dmg <= 0 || !t.alive || t.side === u.side) return;
        const n = Math.min(5, (t.buffs.find((x) => x.id === 'sundering')?.power ?? 0) + 1);
        b.addBuff(t, { id: 'sundering', mods: [{ stat: 'armor', pct: -v * n }], t: 5, power: n, label: 'Sundered', debuff: true });
      },
    }),
  },
  giantslayer: {
    name: 'Giantslayer', side: 'prefix', special: true, fits: [],
    text: (v) => `+${pc(v)} damage against elites, bosses and Wardens`,
    hooks: (v) => ({ beforeHit: (_b, u, t, o) => { if (t.side !== u.side && (t.boss || t.flags.has('elite'))) o.pct *= 1 + v; } }),
  },
  glassEdge: {
    name: 'Glass Edge', side: 'prefix', special: true, fits: [], fixed: true,
    text: (v) => `+${pc(v)} damage, −15% max HP`,
    mods: (v) => [{ stat: 'dmgPct', flat: v }, { stat: 'maxHp', pct: -0.15 }],
  },
  firstBlood: {
    name: 'First Blood', side: 'prefix', special: true, fits: [], fixed: true,
    text: () => "The wearer's first hit on each enemy always crits",
    hooks: () => ({
      beforeHit: (_b, u, t, o) => {
        const key = `firstBlood${u.uid}`;
        if (t.side === u.side || t.flags.has(key)) return;
        t.flags.add(key);
        o.forceCrit = true;
      },
    }),
  },

  // ---------------- special suffixes: sustain, support, the maze ----------------
  // Party-wide ones (◆) are read by the game (game.ts → partyBonus), not in fights.
  foresight: { name: 'Foresight', side: 'suffix', special: true, party: true, fixed: true, fits: [], text: (v) => `${pc(v)} chance per fork to reveal it (party, up to 100%)` },
  prospector: { name: 'Prospector', side: 'suffix', special: true, party: true, fits: [], text: (v) => `+${pc(v)} Gold found (party, up to +50%)` },
  scholar: { name: 'Scholar', side: 'suffix', special: true, party: true, fits: [], text: (v) => `+${pc(v)} XP (party, up to +50%)` },
  salvager: { name: 'Salvager', side: 'suffix', special: true, party: true, fits: [], text: (v) => `+${pc(v)} Scrap from salvage (party, up to +75%)` },
  fleet: { name: 'Fleet', side: 'suffix', special: true, party: true, fits: [], text: (v) => `−${pc(v)} travel time between rooms (party, up to −25%)` },
  fieldMedic: { name: 'Field Medic', side: 'suffix', special: true, party: true, fits: [], text: (v) => `The party heals +${pc(v)} of max HP more after each fight (up to +15%)` },
  luckyFind: { name: 'Lucky Find', side: 'suffix', special: true, party: true, fits: [], text: (v) => `${pc(v)} chance per dropped item to be one rarity higher (party, up to 25%)` },
  secondWind: {
    name: 'Second Wind', side: 'suffix', special: true, fits: [],
    text: (v) => `Once per fight, falling below 30% HP heals ${pc(v)} of max HP`,
    hooks: (v) => ({
      onFightStart: (_b, u) => { u.res.secondWind = 0; },
      onDamageTaken: (b, u) => {
        if (u.res.secondWind || u.hp <= 0 || b.hpFrac(u) >= 0.3) return;
        u.res.secondWind = 1;
        b.heal(u, u, b.maxHp(u) * v);
      },
    }),
  },
  openingWard: {
    name: 'Opening Ward', side: 'suffix', special: true, fits: [],
    text: (v) => `Starts each fight with a shield worth ${pc(v)} of max HP`,
    hooks: (v) => ({ onFightStart: (b, u) => b.addWard(u, b.maxHp(u) * v) }),
  },
  guarding: {
    name: 'Guarding', side: 'suffix', special: true, fits: [],
    text: (v) => `Allies in the wearer's row get +${pc(v)} armor and magic resistance`,
    hooks: rowAura('guarding', 'Guarding', (v) => [{ stat: 'armor', pct: v }, { stat: 'mr', pct: v }]),
  },
  vengeful: {
    name: 'Vengeful', side: 'suffix', special: true, fits: [],
    text: (v) => `When an ally falls, +${pc(v)} haste for 6 s`,
    hooks: (v) => ({
      onAnyDeath: (b, u, victim) => {
        if (u.alive && victim !== u && victim.side === u.side && victim.kind !== 'summon') b.addBuff(u, { id: 'vengeful', mods: [{ stat: 'haste', flat: v }], t: 6, power: v, label: 'Vengeful' }, u);
      },
    }),
  },
  wardSiphon: {
    name: 'Ward Siphon', side: 'suffix', special: true, fits: [],
    text: (v) => `Hits restore ${pc(v)} of max ward, at most once a second`,
    hooks: (v) => ({
      onHit: (b, u, t, r) => {
        if (r.dmg <= 0 || t.side === u.side || b.time - (u.res.siphonAt ?? -9) < 1) return;
        u.res.siphonAt = b.time;
        b.restoreWard(u, v);
      },
    }),
  },
  lastLight: {
    name: 'Last Light', side: 'suffix', special: true, fits: [],
    text: (v) => `When the wearer falls, allies heal ${pc(v)} of their max HP`,
    hooks: (v) => ({ onDeath: (b, u) => { for (const a of b.side(u.side)) if (a !== u) b.heal(u, a, b.maxHp(a) * v); } }),
  },
} satisfies Record<string, AffixDef>;
