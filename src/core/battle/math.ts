/**
 * Combat math (GDD §5 "Combat math"), whole numbers only: multipliers are whole
 * percentages and damage is rounded down once, at the end (TECH.md).
 *
 * Damage order: power − defense − cover (spells only), minimum 1 → triangle →
 * divine → Unflinching → ability halving → crit. Pure damage skips defense.
 */

import { type Force, TUNING } from "../tuning";
import { hexDistance, parseHex } from "./hex";
import type { BattleState, Unit } from "./types";
import { armorDefense, armorHitPenalty, attackWeapon, defenseArmor, effStats } from "./units";

/** What the math needs to read from a battle: the map (cover) and the units (the Dreadlord's bonus). */
export type Board = Pick<BattleState, "map" | "units">;

/** +1: the attacker's force beats the target's; −1: the reverse; 0: neutral (Devotion, same force). */
export function triangle(attacker: Force, target: Force): 1 | 0 | -1 {
  const beats: Partial<Record<Force, Force>> = {
    machina: "primal",
    primal: "umbra",
    umbra: "machina",
  };
  if (beats[attacker] === target) return 1;
  if (beats[target] === attacker) return -1;
  return 0;
}

/** Applies whole-percent multipliers to a base and rounds down once. */
export function scaleDamage(base: number, percents: readonly number[]): number {
  let num = base;
  let den = 1;
  for (const p of percents) {
    num *= p;
    den *= 100;
  }
  return Math.floor(num / den);
}

/** A Dreadlord minion within 2 hexes of its living Marrow gets +2 damage and +2 defense. */
export function nearSummoner(board: Board, u: Unit): boolean {
  if (u.summoner === null) return false;
  const owner = board.units.find((x) => x.id === u.summoner);
  if (!owner?.alive) return false;
  return hexDistance(parseHex(owner.pos), parseHex(u.pos)) <= TUNING.marrow.proximity.radius;
}

export function onRubble(board: Board, u: Unit): boolean {
  return board.map.tiles[u.pos] === "rubble";
}

/** Guard, Exposed, and the Dreadlord bonus: added to both physical and magical defense. */
function defenseMods(board: Board, u: Unit): number {
  const g = TUNING;
  let mod = 0;
  if (u.statuses.guarded) mod += g.guard.defense;
  if (u.statuses.exposed) mod -= g.statuses.exposed.defense;
  if (nearSummoner(board, u)) mod += g.marrow.proximity.defense;
  return mod;
}

/** Physical defense: armor (or a form's hide) and modifiers. Not clamped: Exposed can take it below 0. */
export function physicalDefense(board: Board, u: Unit): number {
  const a = defenseArmor(u);
  return (a ? armorDefense(a.weight, a.band) : 0) + defenseMods(board, u);
}

/** Magical defense: Arcana (armor never adds to it) and modifiers. */
export function magicalDefense(board: Board, u: Unit): number {
  return effStats(u).arc + defenseMods(board, u);
}

/** Momentum (Juggernaut): +1 attack power per 3 Pressure, +2 at most. */
export function momentum(u: Unit): number {
  if (u.kind !== "ironclad" || !u.subclass) return 0;
  const t = TUNING.ironclad;
  return Math.min(t.momentumMax, Math.floor(u.pressure / t.momentumPer));
}

/**
 * Power of a basic attack or counter, the stat included: weapon power + stat,
 * Heavy Blows (+4) and Momentum for the Ironclad, the Dreadlord bonus, Weakened.
 */
export function attackPower(board: Board, u: Unit): number {
  const w = attackWeapon(u);
  let power = w.power + effStats(u)[w.stat];
  if (u.kind === "ironclad") power += TUNING.ironclad.heavyBlowBonus + momentum(u);
  if (nearSummoner(board, u)) power += TUNING.marrow.proximity.damage;
  if (u.statuses.weakened) power -= TUNING.statuses.weakened.power;
  return power;
}

export interface StrikeNumbers {
  /** Damage of a hit that doesn't crit. */
  damage: number;
  /** Damage of a crit (each crit of a Red Crit deals this). */
  critDamage: number;
  /** Hit % (100 for spells: they never miss). */
  hit: number;
  /** Crit %; over 100 means a Red Crit chance (GDD §5). */
  crit: number;
}

interface DamageInput {
  power: number;
  /** null: pure damage (no defense step). */
  defense: number | null;
  cover: number;
  percents: number[];
}

function damagePair(d: DamageInput, critPercent: number): { damage: number; critDamage: number } {
  // No minimum: a hit can do 0 damage (designer's call B3), never less.
  const base = Math.max(0, d.power - (d.defense ?? 0) - d.cover);
  return {
    damage: scaleDamage(base, d.percents),
    critDamage: scaleDamage(base, [...d.percents, critPercent]),
  };
}

function trianglePercent(t: 1 | 0 | -1): number[] {
  const tri = TUNING.combat.triangle;
  if (t === 1) return [tri.advantagePercent];
  if (t === -1) return [tri.disadvantagePercent];
  return [];
}

/** The numbers of a basic attack or counter (GDD §5), before Warded. */
export function attackNumbers(board: Board, attacker: Unit, target: Unit): StrikeNumbers {
  const c = TUNING.combat;
  const w = attackWeapon(attacker);
  const a = effStats(attacker);
  const d = effStats(target);
  const tri = triangle(attacker.force, target.force);
  const defense = w.magical ? magicalDefense(board, target) : physicalDefense(board, target);
  let hit = c.hitBase + c.hitPerPoint * ((w.magical ? a.arc : a.agi) - d.agi) + w.hit;
  if (onRubble(board, target)) hit -= c.cover.light.hit;
  hit += c.triangle.hit * tri;
  hit += armorHitPenalty(target);
  if (attacker.statuses.blinded) hit -= TUNING.statuses.blinded.hit;
  const crit = w.crit + Math.floor(a.agi / c.critAgilityDivisor);
  const dmg = damagePair(
    { power: attackPower(board, attacker), defense, cover: 0, percents: trianglePercent(tri) },
    c.critPercent,
  );
  return { ...dmg, hit: Math.min(c.hitMax, Math.max(c.hitMin, hit)), crit };
}

export type SpellKind = "physical" | "magical" | "pure";

export interface SpellInput {
  /** Power with the stat already added (e.g. spell power + Brutality). */
  power: number;
  kind: SpellKind;
  /** Ability halving and the like (Drain, Grave Grasp: 50). */
  percent?: number;
  divine?: boolean;
  /** The ability's own crit value (none in M1). */
  crit?: number;
}

/** The numbers of a damaging spell (GDD §5): never misses, crits only from its own value. */
export function spellNumbers(
  board: Board,
  caster: Unit,
  target: Unit,
  spell: SpellInput,
): StrikeNumbers {
  const c = TUNING.combat;
  const tri = triangle(caster.force, target.force);
  const percents = trianglePercent(tri);
  if (spell.divine && target.undead) percents.push(c.divinePercent);
  if (target.kind === "justiciar") percents.push(c.unflinchingPercent);
  if (spell.percent !== undefined) percents.push(spell.percent);
  let power = spell.power;
  if (caster.statuses.weakened) power -= TUNING.statuses.weakened.power;
  const defense =
    spell.kind === "pure"
      ? null
      : spell.kind === "magical"
        ? magicalDefense(board, target)
        : physicalDefense(board, target);
  const cover = onRubble(board, target) ? c.cover.light.spellDamage : 0;
  return {
    ...damagePair({ power, defense, cover, percents }, c.critPercent),
    hit: 100,
    crit: spell.crit ?? 0,
  };
}

/** Hits to kill at a damage per hit (before misses). */
export function hitsToKill(damage: number, hp: number): number {
  return Math.ceil(hp / damage);
}
