/**
 * Things that happen to units: damage (Warded first), healing, death, the
 * Ironclad's Pressure and Vent, attacks with their rolls and counters, and
 * forced movement with collisions and the Snare.
 */

import { rollPercent } from "../rng";
import { TUNING } from "../tuning";
import type { BattleEvent, DamageSource } from "./commands";
import { HEX_DIRS, type HexDir, type HexId, hexId, parseHex, step } from "./hex";
import { isWall } from "./map";
import { attackNumbers, nearSummoner, spellNumbers } from "./math";
import { atRange, getUnit, minionsOf, occupant } from "./state";
import { applyStatus, removeStatus } from "./statuses";
import type { BattleState, Unit } from "./types";
import { attackWeapon, effMaxHp, effStats, spellPower } from "./units";

export interface DamageOptions {
  source: DamageSource;
  /** The unit dealing it (null for damage over time). */
  by: Unit | null;
  crit?: boolean;
}

/** Deals damage: a Warded shield takes it first. Returns the HP lost. */
export function takeDamage(
  state: BattleState,
  u: Unit,
  amount: number,
  events: BattleEvent[],
  opts: DamageOptions,
): number {
  if (!u.alive || amount <= 0) return 0;
  let absorbed = 0;
  const ward = u.statuses.warded;
  if (ward) {
    absorbed = Math.min(amount, ward.amount ?? 0);
    ward.amount = (ward.amount ?? 0) - absorbed;
  }
  const lost = Math.min(u.hp, amount - absorbed);
  u.hp -= lost;
  events.push({
    type: "Damaged",
    unit: u.id,
    amount: amount - absorbed,
    absorbed,
    hp: u.hp,
    crit: opts.crit ?? false,
    source: opts.source,
  });
  if (ward && (ward.amount ?? 0) <= 0) removeStatus(u, "warded", events);
  if (u.hp <= 0) {
    kill(state, u, events);
    return lost;
  }
  // Pressure: +1 for each hit taken from an enemy attack or spell (not damage over time).
  if (u.kind === "ironclad" && lost > 0 && opts.by && opts.by.side !== u.side) {
    if (opts.source === "attack" || opts.source === "spell") gainPressure(state, u, 1, events);
  }
  return lost;
}

export function heal(u: Unit, amount: number, events: BattleEvent[]): number {
  if (!u.alive) return 0;
  const gained = Math.max(0, Math.min(amount, effMaxHp(u) - u.hp));
  if (gained > 0) {
    u.hp += gained;
    events.push({ type: "Healed", unit: u.id, amount: gained, hp: u.hp });
  }
  return gained;
}

/** HP lost without being damage (a Drain on an ally, paying for a raise): never below 1. */
export function loseHp(u: Unit, amount: number, events: BattleEvent[]): number {
  const lost = Math.max(0, Math.min(amount, u.hp - 1));
  if (lost > 0) {
    u.hp -= lost;
    events.push({ type: "HpLost", unit: u.id, amount: lost, hp: u.hp });
  }
  return lost;
}

export function kill(state: BattleState, u: Unit, events: BattleEvent[]): void {
  u.alive = false;
  u.hp = 0;
  events.push({ type: "Died", unit: u.id });
  // The Marrow's minions crumble with it.
  for (const m of minionsOf(state, u.id)) {
    m.alive = false;
    m.hp = 0;
    events.push({ type: "Crumbled", unit: m.id });
  }
}

export function gainPressure(
  state: BattleState,
  u: Unit,
  amount: number,
  events: BattleEvent[],
): void {
  if (!u.alive || amount <= 0) return;
  const cap = TUNING.ironclad.pressureCap;
  u.pressure = Math.min(cap, u.pressure + amount);
  events.push({ type: "PressureChanged", unit: u.id, pressure: u.pressure });
  if (u.pressure >= cap) vent(state, u, events);
}

export function setPressure(u: Unit, pressure: number, events: BattleEvent[]): void {
  if (u.pressure === pressure) return;
  u.pressure = pressure;
  events.push({ type: "PressureChanged", unit: u.id, pressure });
}

/** The automatic Vent at the cap: spell power + Brutality to every adjacent enemy; Juggernaut pushes them 1. */
export function vent(state: BattleState, u: Unit, events: BattleEvent[]): void {
  events.push({ type: "Vented", unit: u.id });
  setPressure(u, 0, events);
  const origin = parseHex(u.pos);
  for (const dir of HEX_DIRS) {
    const target = occupant(state, hexId(step(origin, dir)));
    if (!target || target.side === u.side) continue;
    const n = spellNumbers(state, u, target, {
      power: spellPower(u.level) + effStats(u).bru,
      kind: "physical",
    });
    takeDamage(state, target, n.damage, events, { source: "spell", by: u });
    if (u.subclass && target.alive)
      knockback(state, u, target, dir, TUNING.ironclad.ventPush, events);
  }
}

/** Rolls an attack (one hit roll; on a hit, one crit roll, GDD §5) and applies it. Then the counter. */
export function attack(
  state: BattleState,
  attacker: Unit,
  target: Unit,
  events: BattleEvent[],
  counter = false,
  onHit?: (target: Unit) => void,
): void {
  const n = attackNumbers(state, attacker, target);
  const healsOwner = nearSummoner(state, attacker);
  const hit = rollPercent(state.rng, n.hit);
  let crits = 0;
  if (hit) {
    if (n.crit > 100) crits = 1 + (rollPercent(state.rng, n.crit - 100) ? 1 : 0);
    else crits = rollPercent(state.rng, n.crit) ? 1 : 0;
  }
  events.push({ type: "Attacked", attacker: attacker.id, target: target.id, counter, hit, crits });
  if (hit) {
    // A Red Crit is two separate crit hits; each applies on-hit effects.
    const hits = Math.max(1, crits);
    for (let i = 0; i < hits && target.alive; i++) {
      const dmg = crits > 0 ? n.critDamage : n.damage;
      takeDamage(state, target, dmg, events, { source: "attack", by: attacker, crit: crits > 0 });
      if (healsOwner && attacker.summoner) {
        heal(getUnit(state, attacker.summoner), TUNING.marrow.proximity.healOnHit, events);
      }
    }
    if (target.alive) onHit?.(target);
  }
  if (!counter && canCounter(state, target, attacker)) {
    target.counteredRound = state.round;
    attack(state, target, attacker, events, true);
  }
}

/** Whether `defender` strikes back at `attacker` now: once per round, exact range, not Stunned. */
export function canCounter(state: BattleState, defender: Unit, attacker: Unit): boolean {
  if (!defender.alive || !attacker.alive) return false;
  if (defender.statuses.stunned || defender.counteredRound >= state.round) return false;
  return atRange(state, defender.pos, attacker.pos, attackWeapon(defender).range);
}

/** Pure collision damage from the Ironclad's knockback: spell power − 2 at his level. */
function collide(state: BattleState, by: Unit, u: Unit, events: BattleEvent[]): void {
  const power = spellPower(by.level) - TUNING.combat.fixedDamageOffset;
  const n = spellNumbers(state, by, u, { power, kind: "pure" });
  takeDamage(state, u, n.damage, events, { source: "collision", by });
}

/**
 * Pushes `target` up to `tiles` hexes along `dir`. A wall, pillar, the map
 * edge, or a unit stops it, and both it and the unit it hits take collision
 * damage. Rubble doesn't stop it; a Snare does.
 */
export function knockback(
  state: BattleState,
  by: Unit,
  target: Unit,
  dir: HexDir,
  tiles: number,
  events: BattleEvent[],
): void {
  const path: HexId[] = [];
  let collided: Unit | "wall" | null = null;
  for (let i = 0; i < tiles; i++) {
    const next = hexId(step(parseHex(target.pos), dir));
    const blocker = occupant(state, next);
    if (isWall(state.map, next) || blocker) {
      collided = blocker ?? "wall";
      break;
    }
    target.pos = next;
    path.push(next);
    if (state.snare === next && target.side === "enemy") break;
  }
  if (path.length === 0 && collided === null) return;
  events.push({
    type: "Knockback",
    unit: target.id,
    dir,
    path,
    collided: collided === null || collided === "wall" ? collided : collided.id,
  });
  if (collided) {
    collide(state, by, target, events);
    if (collided !== "wall") collide(state, by, collided, events);
  }
  if (target.alive) checkSnare(state, target, events);
}

/** Pulls `target` up to `tiles` hexes along `dir`, stopping before anything in the way (no collision). */
export function pull(
  state: BattleState,
  target: Unit,
  dir: HexDir,
  tiles: number,
  events: BattleEvent[],
): void {
  const path: HexId[] = [];
  for (let i = 0; i < tiles; i++) {
    const next = hexId(step(parseHex(target.pos), dir));
    if (isWall(state.map, next) || occupant(state, next)) break;
    target.pos = next;
    path.push(next);
    if (state.snare === next && target.side === "enemy") break;
  }
  if (path.length === 0) return;
  events.push({ type: "Pulled", unit: target.id, path });
  checkSnare(state, target, events);
}

/**
 * Walks a unit along a path. An enemy stepping on the Snare stops there.
 * Returns the hexes actually walked.
 */
export function walk(state: BattleState, u: Unit, path: HexId[], events: BattleEvent[]): HexId[] {
  const walked: HexId[] = [];
  for (const hex of path) {
    u.pos = hex;
    walked.push(hex);
    if (state.snare === hex && u.side === "enemy") break;
  }
  if (walked.length > 0) events.push({ type: "Moved", unit: u.id, path: walked });
  checkSnare(state, u, events);
  return walked;
}

/** The Snare springs on the first enemy to stand on it: spell power − 2 pure damage, Rooted 2. */
export function checkSnare(state: BattleState, u: Unit, events: BattleEvent[]): void {
  if (state.snare === null || u.pos !== state.snare || u.side !== "enemy" || !u.alive) return;
  const at = state.snare;
  state.snare = null;
  events.push({ type: "SnareTriggered", unit: u.id, at });
  const feral = state.units.find((x) => x.kind === "feral");
  const level = feral?.level ?? state.level;
  const power = spellPower(level) - TUNING.combat.fixedDamageOffset;
  if (feral) {
    const n = spellNumbers(state, feral, u, { power, kind: "pure" });
    takeDamage(state, u, n.damage, events, { source: "snare", by: feral });
  }
  applyStatus(u, "rooted", events, { turns: TUNING.feral.snare.rootTurns });
}
