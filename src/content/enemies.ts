// Shared enemy building blocks (combat.md: Base stats; maze.md: Region themes).
// Each theme file (mire.ts, foundry.ts, crypt.ts) builds its family, elites, boss and Warden from these.
import type { Unit } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import { depthFactor } from '../sim/formulas';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';

export type Role = 'bruiser' | 'tank' | 'caster' | 'archer' | 'special';
export type EncounterKind = 'fight' | 'elite' | 'boss' | 'warden';

export interface RoleStats { hp: number; atk: number; interval: number; armor: number; evasion: number; mr: number; magic?: boolean; ranged?: boolean }

export interface EnemyOpts { tier: number; hpMult?: number; dmgMult?: number; /** Region within the tier, 0–9 (EX a). */ step?: number }

/** HP and damage grow a little with each region inside a tier (EX a); armor, evasion and resist step only with tiers. */
export const power = (o: EnemyOpts) => depthFactor(o.tier) * (1 + T.scaling.regionGrowth * (o.step ?? 0));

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
  return u;
}

export const atk = (u: Unit) => u.weapon.dmg;
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export interface FamilyEntry { make: (o: EnemyOpts) => Unit; w: number }

export function pickFamily(rng: Rng, fam: FamilyEntry[]): (o: EnemyOpts) => Unit {
  return rng.weighted(fam.map((f) => ({ item: f.make, w: f.w })));
}

type EliteMod = 'hasted' | 'armored' | 'vampiric';
const ELITE_MODS: EliteMod[] = ['hasted', 'armored', 'vampiric'];

/**
 * An elite: a family member with elite multipliers, the theme's own modifier (always on) and one random modifier.
 * themeMod adds the theme modifier's effect; its name goes into the elite's name.
 */
export function makeElite(rng: Rng, o: EnemyOpts, fam: FamilyEntry[], themeName: string, themeMod: (u: Unit) => void): Unit {
  const make = pickFamily(rng, fam);
  const u = make({ ...o, hpMult: T.enemies.mult.elite.hp, dmgMult: T.enemies.mult.elite.dmg });
  u.flags.add('elite');
  themeMod(u);
  const mod = rng.pick(ELITE_MODS);
  const em = T.enemies.eliteMods;
  if (mod === 'hasted') u.base.haste += em.hasted;
  if (mod === 'armored') u.base.armor *= em.armored;
  if (mod === 'vampiric') u.hooks.push({ onHit: (b, me, _t, r) => { if (r.dmg) b.heal(me, me, r.dmg * em.vampiric); } });
  u.name = `${cap(mod)} ${themeName} ${u.name}`;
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
