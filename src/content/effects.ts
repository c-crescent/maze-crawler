// Region-long effects (maze.md → Shrines, events and rests): god blessings, event boons and curses.
// They last until the region or the run ends. Numbers are in tuning.ts → effects.
import type { Unit } from '../sim/battle';
import { TUNING as T } from '../sim/tuning';
import { GODS, type GodId } from './characters';
import { GOD_IDS } from './shrines';

export type BoonId = 'fortune' | 'bounty' | 'keenEye' | 'vigor';
export type CurseId = 'frail' | 'sluggish' | 'exposed' | 'unlucky' | 'weary' | 'haunted';

export interface Effects {
  /** God blessings and their strength: 1 = full, 0.5 = from an offering. */
  blessings: Partial<Record<GodId, number>>;
  boons: BoonId[];
  /** Oldest first: the oldest is the one lifted (B7 a). */
  curses: CurseId[];
  /** The region's boss starts with less HP. */
  bossWeak: boolean;
}

export const noEffects = (): Effects => ({ blessings: {}, boons: [], curses: [], bossWeak: false });

const F = () => T.effects;
/** 0.075 → "7.5%" */
const p = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** What a god's blessing does, at a strength. */
export function blessingText(god: GodId, strength = 1): string {
  const s = strength;
  if (god === 'primal') return `+${p(F().primalHp * s)} max HP, and regen in fights ${s >= 1 && F().primalRegen === 1 ? 'is doubled' : `+${p(F().primalRegen * s)}`}`;
  if (god === 'machina') return `+${p(F().machinaArmor * s)} armor and magic resistance`;
  if (god === 'devotion') return `each fight starts with a ward worth ${p(F().devotionWard * s)} of max HP`;
  return `+${p(F().umbraCrit * s)} crit chance`;
}

export const BOONS: Record<BoonId, { name: string; text: () => string }> = {
  fortune: { name: 'Fortune', text: () => `+${p(F().fortuneGold)} Gold` },
  bounty: { name: 'Bounty', text: () => `+${p(F().bountyXp)} XP` },
  keenEye: { name: 'Keen Eye', text: () => "every fork shows each path's first room" },
  vigor: { name: 'Vigor', text: () => 'the heal after each fight is doubled' },
};

export const CURSES: Record<CurseId, { name: string; text: () => string }> = {
  frail: { name: 'Frail', text: () => `−${p(F().frailHp)} max HP` },
  sluggish: { name: 'Sluggish', text: () => `−${p(F().sluggishHaste)} haste` },
  exposed: { name: 'Exposed', text: () => `−${p(F().exposedArmor)} armor and magic resistance` },
  unlucky: { name: 'Unlucky', text: () => `−${p(F().unluckyCrit)} crit chance` },
  weary: { name: 'Weary', text: () => 'the heal after each fight is halved' },
  haunted: { name: 'Haunted', text: () => `enemies start each fight with a ward worth ${p(F().hauntedWard)} of max HP` },
};
export const BOON_IDS = Object.keys(BOONS) as BoonId[];
export const CURSE_IDS = Object.keys(CURSES) as CurseId[];

export const godTheme = (god: GodId) => GODS[god].theme;

const has = (e: Effects, c: CurseId) => e.curses.includes(c);

/**
 * Blessings and curses on a party member, set before the fight starts. They change the base stats, so they
 * hold for the whole fight: nothing in it can cleanse them, and effects that read stats see them.
 */
export function applyToHero(u: Unit, e: Effects): void {
  const w = (g: GodId) => e.blessings[g] ?? 0;
  u.base.maxHp *= 1 + F().primalHp * w('primal') - (has(e, 'frail') ? F().frailHp : 0);
  if (w('primal')) u.res.regenMult = 1 + F().primalRegen * w('primal');
  const armor = 1 + F().machinaArmor * w('machina') - (has(e, 'exposed') ? F().exposedArmor : 0);
  u.base.armor *= armor;
  u.base.mr *= armor;
  u.base.crit += F().umbraCrit * w('umbra') - (has(e, 'unlucky') ? F().unluckyCrit : 0);
  // B8 a: a plain haste penalty. It adds to slows and can't be cleansed.
  if (has(e, 'sluggish')) u.base.haste -= F().sluggishHaste;
  const ward = F().devotionWard * w('devotion');
  if (ward) u.hooks.push({ onFightStart: (b, me) => b.addWard(me, b.maxHp(me) * ward) });
}

export function applyToEnemy(u: Unit, e: Effects): void {
  if (has(e, 'haunted')) u.hooks.push({ onFightStart: (b, me) => b.addWard(me, b.maxHp(me) * F().hauntedWard) });
  // Not Wardens. startHpFrac is the share of max HP a unit starts the fight with.
  if (e.bossWeak && u.boss && !u.flags.has('warden')) u.startHpFrac = 1 - F().bossWeak;
}

/** The heal after a fight: Weary halves it, Vigor doubles it; together they cancel out. */
export function recoveryMult(e: Effects): number { return (has(e, 'weary') ? F().wearyHeal : 1) * (e.boons.includes('vigor') ? F().vigorHeal : 1); }
export function goldBonus(e: Effects): number { return e.boons.includes('fortune') ? F().fortuneGold : 0; }
export function xpMult(e: Effects): number { return 1 + (e.boons.includes('bounty') ? F().bountyXp : 0); }

export interface EffectChip { key: string; kind: 'blessing' | 'boon' | 'curse' | 'info'; name: string; text: string; god?: GodId }

/** Everything on the party, for the chips under the region banner. */
export function effectChips(e: Effects): EffectChip[] {
  const out: EffectChip[] = [];
  for (const god of GOD_IDS) {
    const s = e.blessings[god];
    if (s) out.push({ key: `b-${god}`, kind: 'blessing', god, name: `${godTheme(god)} blessing${s < 1 ? ' (half)' : ''}`, text: blessingText(god, s) });
  }
  for (const id of e.boons) out.push({ key: id, kind: 'boon', name: BOONS[id].name, text: BOONS[id].text() });
  if (e.bossWeak) out.push({ key: 'bossWeak', kind: 'boon', name: 'Boss weakened', text: `the region's boss starts with ${p(F().bossWeak)} less HP` });
  for (const id of e.curses) out.push({ key: id, kind: 'curse', name: CURSES[id].name, text: CURSES[id].text() });
  return out;
}
