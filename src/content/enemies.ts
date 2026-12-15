// Shared enemy building blocks (combat.md: Base stats; maze.md: Region themes).
// Each theme file (mire.ts, foundry.ts, crypt.ts) builds its family, elites, boss and Warden from these.
import type { Unit } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import { depthFactor } from '../sim/formulas';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { addEliteMods, type EliteModId } from './eliteMods';

export type Role = 'bruiser' | 'tank' | 'caster' | 'archer' | 'special';
export type EncounterKind = 'fight' | 'elite' | 'boss' | 'warden';

export interface RoleStats { hp: number; atk: number; interval: number; armor: number; evasion: number; mr: number; magic?: boolean; ranged?: boolean }

export interface EnemyOpts { tier: number; hpMult?: number; dmgMult?: number; /** Region within the tier, 0–9 (EX a). */ step?: number }

/** HP and damage grow with each region (K2 a); armor, evasion and resist step only with tiers. */
export function power(o: EnemyOpts): number {
  const S = T.scaling;
  const regions = (o.step ?? 0) + (S.growthCarries ? (o.tier - 1) * (S.regionsPerTier - 1) : 0);
  return depthFactor(o.tier) * (1 + S.regionGrowth * regions);
}

export function enemy(name: string, role: Role, row: 'front' | 'back', o: EnemyOpts, over: Partial<RoleStats> = {}): Unit {
  const s: RoleStats = { ...(T.enemies.roles[role] as RoleStats), ...over };
  const f = depthFactor(o.tier);
  const p = power(o);
  const base = zeroStats();
  base.maxHp = Math.round(s.hp * p * (o.hpMult ?? 1));
  base.armor = s.armor * f;
  base.evasion = s.evasion * f;
  base.mr = s.mr * f;
  base.crit = T.enemies.crit;
  const u = makeUnit({
    name, side: 1, row, kind: 'enemy', role, base,
    weapon: { dmg: s.atk * p * (o.dmgMult ?? 1), offDmg: 0, interval: s.interval, ranged: !!s.ranged, magic: !!s.magic },
  });
  u.hp = base.maxHp;
  u.species = name;
  return u;
}

/** A Warden's multipliers: the shared ones times its own. The scripted first-run Warden skips its own and gets extra HP. */
export function wardenMult(theme: keyof typeof T.enemies.wardens, firstRun?: boolean): { hpMult: number; dmgMult: number } {
  const all = T.enemies.mult.warden, own = T.enemies.wardens[theme];
  return firstRun ? { hpMult: all.hp * T.enemies.firstRunWardenHp, dmgMult: all.dmg } : { hpMult: all.hp * own.hp, dmgMult: all.dmg * own.dmg };
}

export const atk = (u: Unit) => u.weapon.dmg;

export interface FamilyEntry { make: (o: EnemyOpts) => Unit; w: number }

export function pickFamily(rng: Rng, fam: FamilyEntry[]): (o: EnemyOpts) => Unit {
  return rng.weighted(fam.map((f) => ({ item: f.make, w: f.w })));
}

/**
 * An elite: a family member with elite multipliers, the theme's own modifier (always on, and in its name) and
 * 1–3 random modifiers by tier, shown as chips. `never`: random modifiers this theme's elites don't roll.
 */
export function makeElite(rng: Rng, o: EnemyOpts, fam: FamilyEntry[], themeName: string, themeMod: (u: Unit) => void, never: EliteModId[] = []): Unit {
  const make = pickFamily(rng, fam);
  const u = make({ ...o, hpMult: T.enemies.mult.elite.hp, dmgMult: T.enemies.mult.elite.dmg });
  u.flags.add('elite');
  themeMod(u);
  addEliteMods(rng, u, o.tier, never);
  u.name = `${themeName} ${u.name}`;
  return u;
}

/** A normal fight: 3–5 family members, with at least one in the front row. */
export function normalFight(rng: Rng, o: EnemyOpts, fam: FamilyEntry[], frontFallback: (o: EnemyOpts) => Unit, pairs?: (u: Unit) => ((o: EnemyOpts) => Unit) | undefined): Unit[] {
  const n = rng.int(T.enemies.fightSizeMin, T.enemies.fightSizeMax);
  const list: Unit[] = [];
  for (let i = 0; i < n; i++) {
    const u = pickFamily(rng, fam)(o);
    list.push(u);
    const mate = pairs?.(u);
    if (mate && i + 1 < n) { list.push(mate(o)); i++; }
  }
  if (!list.some((u) => u.row === 'front')) list[0] = frontFallback(o);
  return list;
}

/** Applies a short buff every step while a condition holds (auras such as the Bulwark Engine's). */
export const AURA_T = 0.25;
