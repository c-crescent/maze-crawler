/**
 * Enemy intents and turns (TECH.md "Enemies"). An intent locks at deployment
 * and at the end of each enemy turn, and never changes once shown.
 *
 * - Target: a party unit it can reach with one move plus its weapon range;
 *   the one it would hurt most (forecast damage, ignoring hit %), then the
 *   lowest HP, then spawn order. Nobody in reach: "advance".
 * - Its turn: attack from where it stands if it can; otherwise move once to an
 *   attack hex (one its target can't counter from first, then the nearest),
 *   then attack. If the target has left its reach, it moves toward it and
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

/** Hexes `u` could attack `target` from with at most one move, cheapest first; its own hex first. */
function attackHexes(state: BattleState, u: Unit, target: Unit): HexId[] {
  const range = attackWeapon(u).range;
  return [u.pos, ...moveDestinations(state, u)].filter((hex) =>
    atRange(state, hex, target.pos, range),
  );
}

export function computeIntent(state: BattleState, u: Unit): Intent {
  let best: { target: Unit; damage: number } | null = null;
  for (const target of foes(state, u)) {
    if (attackHexes(state, u, target).length === 0) continue;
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
    const hexes = attackHexes(state, u, target);
    if (hexes.length === 0) {
      advance(state, u, () => (target.alive ? target.pos : null), events);
      return;
    }
    // Prefer a hex the target can't counter from (only sight can differ: range is exact).
    const safe = hexes.find((hex) => {
      const from = u.pos;
      u.pos = hex;
      const counters = canCounter(state, target, u);
      u.pos = from;
      return !counters;
    });
    u.ap -= TUNING.ap.move;
    walk(state, u, movePath(state, u, safe ?? (hexes[0] as HexId)), events);
  }
  if (
    u.alive &&
    target.alive &&
    u.ap >= attackCost(u) &&
    atRange(state, u.pos, target.pos, range)
  ) {
    u.ap -= attackCost(u);
    attack(state, u, target, events);
  }
}
