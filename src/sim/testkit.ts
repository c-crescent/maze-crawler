// Helpers shared by the tests. Not part of the game: nothing outside *.test.ts imports it.
import { Battle, makeUnit, zeroStats, type Stats, type Unit } from './battle';
import { applyLevelFixed, buildHeroUnit, newHero, type Hero } from './hero';
import type { NodeType, Step } from './maze';
import { Rng } from './rng';
import { TUNING as T } from './tuning';

/** A plain unit with no skills: 1000 HP and a weak attack every 2 s. */
export function dummy(side: 0 | 1, o: Partial<Stats> = {}, row: 'front' | 'back' = 'front'): Unit {
  const base = { ...zeroStats(), maxHp: 1000, ...o };
  const u = makeUnit({ name: `u${side}`, side, row, kind: side === 0 ? 'hero' : 'enemy', base, weapon: { dmg: 10, offDmg: 0, interval: 2, ranged: false, magic: false } });
  u.hp = base.maxHp;
  return u;
}

/** A character at a level, with its preset's points and starting gear. `mod` changes it before it's built. */
export function heroAt(id: string, level = 10, mod?: (h: Hero) => void): Unit {
  const h = newHero(id);
  for (let l = 1; l < level; l++) { applyLevelFixed(h); h.attrs[h.preset] += T.hero.levelFree; }
  h.hp = 1e9;
  mod?.(h);
  return buildHeroUnit(h, level);
}

export const battle = (seed = 1): Battle => new Battle({ tier: 1, rng: Rng.seed(seed) });
export const run = (b: Battle, seconds: number): void => { for (let i = 0; i < Math.round(seconds * 10); i++) b.step(0.1); };
export const node = (n: NodeType): Step => ({ t: 'node', node: n });
