// Small helpers shared by skill definitions.
import type { Battle, HitOpts, Unit, SkillDef, Hooks } from '../sim/battle';
import { TUNING as T } from '../sim/tuning';

export const pct = (n: number) => n / 100;

export function active(
  id: string, name: string, cd: number, desc: string,
  use: (b: Battle, u: Unit) => boolean | void,
  extra: Partial<SkillDef> = {},
): SkillDef {
  return { id, name, kind: 'active', cd, desc, use, ...extra };
}

export function passive(id: string, name: string, desc: string, hooks: Hooks, extra: Partial<SkillDef> = {}): SkillDef {
  return { id, name, kind: 'passive', desc, hooks, ...extra };
}

/** One physical hit on the default (weighted) target. */
export function strike(b: Battle, u: Unit, p: number, o: Partial<HitOpts> = {}): Unit | undefined {
  const t = b.pickTarget(u);
  if (!t) return undefined;
  b.hit(u, t, { pct: p, isSkill: true, ...o });
  return t;
}

/** Any enemy in either row, ignoring weights (skills that "reach" the back row). */
export function anyEnemy(b: Battle, u: Unit): Unit | undefined {
  const foes = b.enemies(u).filter((x) => b.targetable(x));
  return foes.length ? b.rng.pick(foes) : undefined;
}

export const hasEnemies = (b: Battle, u: Unit) => b.enemies(u).some((x) => b.targetable(x));

export function strOf(u: Unit): number { return u.res.str ?? 0; }
export function agiOf(u: Unit): number { return u.res.agi ?? 0; }
/** Whole steps of 20 Agi. */
export function agiSteps(u: Unit): number { return Math.floor(agiOf(u) / 20); }
export function intOf(u: Unit): number { return u.res.int ?? 0; }

export function hasPassive(u: Unit, id: string): boolean { return u.flags.has(`p:${id}`); }

/** Summon numbers after tuning.summons, as shares and as the text shown in skill descriptions. */
export const summonHp = (share: number) => share * T.summons.hp;
export const summonDmg = (share: number) => share * T.summons.dmg;
export const asPct = (x: number) => `${+(x * 100).toFixed(1)}%`;
export const hpText = (share: number) => asPct(summonHp(share));
export const dmgText = (share: number) => asPct(summonDmg(share));

/** The summoners' resources (N1): Souls and Parts. Fractions are progress toward the next whole one. */
export type SummonPool = 'souls' | 'parts';
export function gainPool(u: Unit, pool: SummonPool, n: number): void {
  u.res[pool] = Math.min(T.summons[pool].max, (u.res[pool] ?? 0) + n);
}
export function tickPool(u: Unit, pool: SummonPool, dt: number): void {
  const every = T.summons[pool].every;
  if (every > 0) gainPool(u, pool, dt / every);
}
/**
 * Whether a summon skill can be paid for now. Skills fire in slot order, so a ready summon skill in an
 * earlier slot that can't be paid for yet makes the later ones wait: the player's order sets what to save for.
 */
export function canPay(u: Unit, pool: SummonPool, id: string): boolean {
  const have = (u.res[pool] ?? 0) + 1e-9;
  for (const s of u.skills) {
    if (s.def.cost === undefined) continue;
    if (s.def.id === id) return have >= s.def.cost;
    if (s.cd <= 0 && have < s.def.cost) return false;
  }
  return false;
}
/** The pool a summoner pays from, if any. */
export const poolOf = (u: Unit): SummonPool | undefined => (u.heroId === 'marrow' ? 'souls' : u.heroId === 'rustmancer' ? 'parts' : undefined);

/** A summon skill: costs `cost` from the pool when it goes off. `room` says whether there's space for it. */
export function summonSkill(
  pool: SummonPool, id: string, name: string, cd: number, cost: number, desc: string,
  room: (b: Battle, u: Unit) => boolean, use: (b: Battle, u: Unit) => boolean | void, extra: Partial<SkillDef> = {},
): SkillDef {
  const noun = pool === 'souls' ? (cost === 1 ? 'Soul' : 'Souls') : (cost === 1 ? 'Part' : 'Parts');
  return active(id, name, cd, `Costs ${cost} ${noun}. ${desc}`, (b, u) => {
    if (use(b, u) === false) return false;
    u.res[pool] = Math.max(0, (u.res[pool] ?? 0) - cost);
  }, { cost, canUse: (b, u) => room(b, u) && canPay(u, pool, id), ...extra });
}
