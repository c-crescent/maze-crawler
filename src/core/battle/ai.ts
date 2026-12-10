/**
 * Enemy intents and turns (TECH.md "Enemies"). An intent locks at deployment
 * and at the end of each enemy turn, and never changes once shown.
 *
 * - Target: a party unit it can attack this turn, spending its 3 AP on moves
 *   (1 AP each) and at least one attack; the one it would hurt most (forecast damage, ignoring hit %), then the
 *   lowest HP, then spawn order. Nobody in reach: "advance".
 * - Its turn: attack from where it stands if it can; otherwise move (as many
 *   moves as it takes) to an attack hex (one its target can't counter from
 *   first, then the nearest), then attack with every AP it has left. If the target has left its reach, it moves toward it and
 *   doesn't attack; if the target is dead, or the intent is "advance", it
 *   spends all its AP moving toward the nearest party unit.
 */

import { TUNING } from "../tuning";
import { attack, canCounter, walk } from "./combat";
import type { BattleEvent } from "./commands";
import type { HexId } from "./hex";
import { attackNumbers } from "./math";
import { moveDestinations, movePath } from "./moves";
import { atRange, distance, foes } from "./state";
import type { BattleState, Intent, Unit } from "./types";
import { attackWeapon } from "./units";

/** An attack hex and the moves (one hex per Move) that get there. */
interface AttackPlan {
  hex: HexId;
  legs: HexId[];
}

/** Every hex `u` can stand on after at most `maxMoves` moves, with the legs that reach it (its own hex first). */
function planMoves(state: BattleState, u: Unit, maxMoves: number): Map<HexId, HexId[]> {
  const found = new Map<HexId, HexId[]>([[u.pos, []]]);
  const home = u.pos;
  let frontier: HexId[] = [home];
  for (let leg = 0; leg < maxMoves; leg++) {
    const next: HexId[] = [];
    for (const from of frontier) {
      u.pos = from;
      for (const hex of moveDestinations(state, u)) {
        if (found.has(hex)) continue;
        found.set(hex, [...(found.get(from) as HexId[]), hex]);
        next.push(hex);
      }
    }
    frontier = next;
  }
  u.pos = home;
  return found;
}

function maxMovesFor(u: Unit): number {
  return Math.floor((TUNING.ap.perTurn - attackCost(u)) / TUNING.ap.move);
}

/** Hexes `u` could attack `target` from this turn (one attack kept back), fewest moves first. */
function attackHexes(
  state: BattleState,
  u: Unit,
  target: Unit,
  moves: Map<HexId, HexId[]> = planMoves(state, u, maxMovesFor(u)),
): AttackPlan[] {
  const range = attackWeapon(u).range;
  return [...moves]
    .map(([hex, legs]) => ({ hex, legs }))
    .filter((p) => atRange(state, p.hex, target.pos, range))
    .sort((a, b) => a.legs.length - b.legs.length);
}

/** The hex an enemy attacks `target` from: of the fewest-move hexes, one the target can't counter from first. */
export function attackPlan(state: BattleState, u: Unit, target: Unit): AttackPlan | null {
  const all = attackHexes(state, u, target);
  // Only among the fewest-move hexes: a detour would cost attacks.
  const plans = all.filter((p) => p.legs.length === (all[0]?.legs.length ?? 0));
  const safe = plans.find((p) => {
    const from = u.pos;
    u.pos = p.hex;
    const counters = canCounter(state, target, u);
    u.pos = from;
    return !counters;
  });
  return safe ?? plans[0] ?? null;
}

/** How many attacks a full turn gets on `target`: the AP left after the moves it needs. */
export function plannedAttacks(state: BattleState, u: Unit, target: Unit): number {
  const plan = attackPlan(state, u, target);
  if (!plan) return 0;
  return Math.floor((TUNING.ap.perTurn - plan.legs.length * TUNING.ap.move) / attackCost(u));
}

export function computeIntent(state: BattleState, u: Unit): Intent {
  let best: { target: Unit; damage: number } | null = null;
  const moves = planMoves(state, u, maxMovesFor(u));
  for (const target of foes(state, u)) {
    if (attackHexes(state, u, target, moves).length === 0) continue;
    const damage = attackNumbers(state, u, target).damage;
    if (!best || damage > best.damage || (damage === best.damage && target.hp < best.target.hp)) {
      best = { target, damage };
    }
  }
  return best ? { kind: "attack", target: best.target.id } : { kind: "advance" };
}

export function lockIntent(state: BattleState, u: Unit, events: BattleEvent[]): void {
  const intent = computeIntent(state, u);
  state.intents[u.id] = intent;
  events.push({ type: "IntentLocked", unit: u.id, intent });
}

/** One move toward `goal`: the destination closest to it (then cheapest). False if no move gets closer. */
function stepToward(state: BattleState, u: Unit, goal: HexId, events: BattleEvent[]): boolean {
  if (u.ap < TUNING.ap.move) return false;
  const here = distance(u.pos, goal);
  const dests = moveDestinations(state, u);
  let best: HexId | null = null;
  for (const hex of dests) {
    if (distance(hex, goal) < (best === null ? here : distance(best, goal))) best = hex;
  }
  if (best === null) return false;
  u.ap -= TUNING.ap.move;
  walk(state, u, movePath(state, u, best), events);
  return true;
}

function nearestFoe(state: BattleState, u: Unit): Unit | null {
  let best: Unit | null = null;
  for (const f of foes(state, u)) {
    if (!best || distance(u.pos, f.pos) < distance(u.pos, best.pos)) best = f;
  }
  return best;
}

/** Spends all AP moving toward a hex (stops early if it can't get closer or gets Rooted). */
function advance(
  state: BattleState,
  u: Unit,
  goal: () => HexId | null,
  events: BattleEvent[],
): void {
  for (;;) {
    const g = goal();
    if (g === null || !u.alive || distance(u.pos, g) <= 1) return;
    if (!stepToward(state, u, g, events)) return;
  }
}

function attackCost(u: Unit): number {
  return u.kind === "ironclad" ? TUNING.ironclad.heavyBlowAp : TUNING.ap.attack;
}

export function runEnemyTurn(state: BattleState, u: Unit, events: BattleEvent[]): void {
  const intent = state.intents[u.id] ?? { kind: "advance" };
  const toNearest = () => nearestFoe(state, u)?.pos ?? null;
  if (intent.kind === "advance") {
    advance(state, u, toNearest, events);
    return;
  }

  const target = state.units.find((x) => x.id === intent.target);
  if (!target?.alive) {
    advance(state, u, toNearest, events);
    return;
  }

  const range = attackWeapon(u).range;
  if (!atRange(state, u.pos, target.pos, range)) {
    const plan = attackPlan(state, u, target);
    if (!plan) {
      advance(state, u, () => (target.alive ? target.pos : null), events);
      return;
    }
    for (const leg of plan.legs) {
      if (!u.alive || u.statuses.rooted) break;
      u.ap -= TUNING.ap.move;
      walk(state, u, movePath(state, u, leg), events);
      if (u.pos !== leg) break;
    }
  }
  while (
    u.alive &&
    target.alive &&
    u.ap >= attackCost(u) &&
    atRange(state, u.pos, target.pos, range)
  ) {
    u.ap -= attackCost(u);
    attack(state, u, target, events);
  }
}

/** The attacks an enemy's locked intent promises (0 for "advance", or if its target is gone). */
export function intendedAttacks(state: BattleState, u: Unit): number {
  const intent = state.intents[u.id];
  if (intent?.kind !== "attack") return 0;
  const target = state.units.find((x) => x.id === intent.target && x.alive);
  return target ? plannedAttacks(state, u, target) : 0;
}
