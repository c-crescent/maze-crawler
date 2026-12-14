// Small helpers shared by skill definitions.
import type { Battle, HitOpts, Unit, SkillDef, Hooks } from '../sim/battle';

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
export function intOf(u: Unit): number { return u.res.int ?? 0; }

export function hasPassive(u: Unit, id: string): boolean { return u.flags.has(`p:${id}`); }
