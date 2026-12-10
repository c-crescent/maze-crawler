/**
 * XP and level-ups (GDD §4; M1 rules in TECH.md). The party shares one XP
 * total and level. Stats follow from the level (Fixed growth, in
 * `characterStats`), so a level-up only has to move the level and the HP.
 */

import { characterMaxHp, characterStats } from "../battle/units";
import { type CharacterId, STATS, type Stats, TUNING } from "../tuning";

const X = TUNING.xp;

/** XP to go from `level` to `level + 1`. */
export function xpToNext(level: number): number {
  return X.levelBase + X.levelStep * (level - 1);
}

/** Total XP at which the party reaches `level` (0 at level 1). */
export function xpForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpToNext(l);
  return total;
}

/** The level a total buys, at most the cap (XP past the cap is kept but does nothing). */
export function levelForXp(xp: number): number {
  let level = 1;
  while (level < TUNING.levelCap && xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function battleXp(band: number): number {
  const xp = X.battle[band];
  if (xp === undefined) throw new Error(`battleXp: no XP for band ${band}`);
  return xp;
}

/** Where the party stands within its level, for an XP bar. `need` is 0 at the cap. */
export function xpProgress(xp: number): { level: number; into: number; need: number } {
  const level = levelForXp(xp);
  if (level >= TUNING.levelCap) return { level, into: 0, need: 0 };
  return { level, into: xp - xpForLevel(level), need: xpToNext(level) };
}

/** What a character gains going from one level to another (several levels add up). */
export function levelGains(
  id: CharacterId,
  from: number,
  to: number,
): { stats: Partial<Stats>; maxHp: number } {
  const a = characterStats(id, from);
  const b = characterStats(id, to);
  const stats: Partial<Stats> = {};
  for (const st of STATS) if (b[st] !== a[st]) stats[st] = b[st] - a[st];
  return { stats, maxHp: characterMaxHp(id, to) - characterMaxHp(id, from) };
}

/** True if going from one level to the other passes the subclass checkpoint. */
export function reachesSubclass(from: number, to: number): boolean {
  return from < TUNING.subclassLevel && to >= TUNING.subclassLevel;
}
