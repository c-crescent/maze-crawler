// What changes for a character if they wear an item (ui.md → Gear comparison). Display only: no game rules here.
import { STAT_KEYS, type StatKey } from './battle';
import { canEquip, heroBaseStats, heroWeapon, type Hero } from './hero';
import { AFFIXES, affixText, rarityRank, sortedAffixes, uniqueDef, type GearSlot, type Item } from './items';
import { TUNING as T } from './tuning';

export interface Change { text: string; good: boolean }
export interface Comparison {
  /** Stats that change, as the character's totals: "+22 Magic Power". */
  stats: Change[];
  /** Effects gained and lost, in words: the stats above don't show them. */
  gains: string[];
  loses: string[];
  /** Items that come off: the slot's, and the offhand under a two-handed weapon. */
  replaces: Item[];
  /** No stat goes down and at least one goes up. Effects don't count. */
  upgrade: boolean;
  /** How many stats get worse. */
  downs: number;
}

/** How each stat reads, and whether it is a percentage. Order is the order shown. Stats gear can't change are left out. */
const SHOWN: [StatKey, string, boolean][] = [
  ['physPower', 'Physical Power', false], ['magicPower', 'Magic Power', false], ['dmgPct', 'Damage', true],
  ['crit', 'Crit Chance', true], ['critDmg', 'Crit Damage', true], ['haste', 'Haste', true], ['accuracy', 'Accuracy', false],
  ['mrPierce', 'Magic Pierce', true], ['dotDuration', 'Damage over Time Duration', true], ['buffDuration', 'Effect Duration', true],
  ['healDone', 'Healing Done', true],
  ['maxHp', 'Max HP', false], ['wardMax', 'Ward', false], ['armor', 'Armor', false], ['mr', 'Magic Resistance', false], ['evasion', 'Evasion', false],
  ['dmgReduce', 'Damage Reduction', true], ['critResist', 'Crit Resistance', true], ['dotTaken', 'Damage over Time Taken', true],
  ['healRecv', 'Healing Received', true], ['regen', 'Regen', true],
];
/** Less of these is better. */
const LOWER_IS_BETTER: StatKey[] = ['dotTaken'];
/** Stats no gear gives. A test checks that together with SHOWN they cover every stat. */
export const NOT_ON_GEAR: StatKey[] = ['slow', 'takenPct', 'dealLess', 'critTaken'];
export const coveredStats = (): StatKey[] => STAT_KEYS.filter((k) => NOT_ON_GEAR.includes(k) || SHOWN.some(([s]) => s === k));

/** The hero's weapon damage per second, both hands. A gun pair fires both, each at Twin Barrels' share. */
function dps(h: Hero): number {
  const w = heroWeapon(h);
  return (w.gunPair ? (w.dmg + w.offGun) * T.hero.twinBarrelShot : w.dmg + w.offDmg) / w.interval;
}

/** What an item does that isn't a stat: special affixes and a unique's effect, unless those only give stats. */
function effects(it: Item): string[] {
  const out: string[] = [];
  for (const { a } of sortedAffixes(it)) {
    const d = AFFIXES[a.k];
    if (d.special && !(d.mods && !d.hooks)) out.push(affixText(a, it.tier));
  }
  const u = uniqueDef(it);
  if (u && !(u.mods && !u.hooks)) out.push(u.effect.replace(/\.$/, ''));
  return out;
}
function wornEffects(h: Hero): string[] {
  const out = Object.values(h.gear).flatMap((it) => (it ? effects(it) : []));
  if (h.gear.main?.ranged && !h.gear.main.magic) out.push('Ranged attacks');
  if (heroWeapon(h).gunPair) out.push('Twin Barrels: a gun in each hand fires both');
  return out;
}

/** The character wearing the item, on a copy. */
function wearing(h: Hero, it: Item, slot: GearSlot): Hero {
  const gear = { ...h.gear, [slot]: it };
  if (slot === 'main' && it.hands === 2) gear.off = undefined;
  return { ...h, gear };
}

export function compareGear(h: Hero, it: Item, slot: GearSlot): Comparison {
  const next = wearing(h, it, slot);
  const a = heroBaseStats(h), b = heroBaseStats(next);
  const stats: Change[] = [];
  const add = (label: string, from: number, to: number, digits: number, unit = '', lower = false) => {
    const f = 10 ** digits;
    // Rounded first, so the change matches the totals on the sheet.
    const d = (Math.round(to * f) - Math.round(from * f)) / f;
    if (d) stats.push({ text: `${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(digits).replace(/\.0$/, '')}${unit} ${label}`, good: lower ? d < 0 : d > 0 });
  };
  add('DPS', dps(h), dps(next), 1);
  for (const [k, label, pct] of SHOWN) add(label, a[k] * (pct ? 100 : 1), b[k] * (pct ? 100 : 1), pct ? 1 : 0, pct ? '%' : '', LOWER_IS_BETTER.includes(k));
  const before = wornEffects(h), after = wornEffects(next);
  const minus = (x: string[], y: string[]) => { const rest = [...y]; return x.filter((e) => { const i = rest.indexOf(e); if (i >= 0) rest.splice(i, 1); return i < 0; }); };
  const downs = stats.filter((s) => !s.good).length;
  return {
    stats, gains: minus(after, before), loses: minus(before, after),
    replaces: [h.gear[slot], slot === 'main' && it.hands === 2 ? h.gear.off : undefined].filter((x): x is Item => !!x),
    upgrade: downs === 0 && stats.length > 0, downs,
  };
}

const SLOTS_FOR: Record<Item['slot'], GearSlot[]> = { main: ['main', 'off'], off: ['off'], armor: ['armor'], trinket: ['t1', 't2'] };

export type Fitting = { slot: GearSlot; cmp: Comparison; why?: undefined } | { why: string };

/**
 * Where an item goes on a character when no slot is chosen: an empty slot, then the one where fewer stats
 * go down, then Trinket 1 or the main hand. Or why they can't wear it.
 */
export function fitItem(h: Hero, it: Item): Fitting {
  const all = SLOTS_FOR[it.slot];
  const can = all.filter((s) => canEquip(h, it, s) === null);
  if (!can.length) return { why: canEquip(h, it, all[0])! };
  const opts = can.map((slot) => ({ slot, cmp: compareGear(h, it, slot) }));
  return opts.find((o) => !h.gear[o.slot]) ?? opts.reduce((x, y) => (y.cmp.downs < x.cmp.downs ? y : x));
}

/** The pack items that fit one slot: upgrades first, then fewest stats going down, then tier, then rarity. */
export function choicesFor(h: Hero, items: Item[], slot: GearSlot): { it: Item; cmp: Comparison }[] {
  return items.filter((it) => canEquip(h, it, slot) === null)
    .map((it) => ({ it, cmp: compareGear(h, it, slot) }))
    .sort((x, y) => Number(y.cmp.upgrade) - Number(x.cmp.upgrade) || x.cmp.downs - y.cmp.downs || y.it.tier - x.it.tier || rarityRank(y.it.rarity) - rarityRank(x.it.rarity));
}
