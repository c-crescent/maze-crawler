/** Lookups on a battle state. */

import { type HexId, hexDistance, parseHex } from "./hex";
import { lineOfSight } from "./los";
import { isWall } from "./map";
import type { BattleState, Unit, UnitId } from "./types";

export function getUnit(state: BattleState, id: UnitId): Unit {
  const u = state.units.find((x) => x.id === id);
  if (!u) throw new Error(`no unit ${id}`);
  return u;
}

export function living(state: BattleState): Unit[] {
  return state.units.filter((u) => u.alive);
}

/** The living unit standing on a hex. */
export function occupant(state: BattleState, hex: HexId): Unit | undefined {
  return state.units.find((u) => u.alive && u.pos === hex);
}

/** A hex a unit could stand on: on the map, not a pillar, nobody there. */
export function isEmpty(state: BattleState, hex: HexId): boolean {
  return !isWall(state.map, hex) && !occupant(state, hex);
}

export function distance(a: HexId, b: HexId): number {
  return hexDistance(parseHex(a), parseHex(b));
}

/** In range for something with exact range `range`: right distance, and sight at 2 or more. */
export function atRange(state: BattleState, from: HexId, to: HexId, range: number): boolean {
  const d = distance(from, to);
  return d === range && (d < 2 || lineOfSight(state.map, from, to));
}

/** Within `range` (1..range), with sight at 2 or more. */
export function withinRange(state: BattleState, from: HexId, to: HexId, range: number): boolean {
  const d = distance(from, to);
  return d <= range && (d < 2 || lineOfSight(state.map, from, to));
}

export function foes(state: BattleState, u: Unit): Unit[] {
  return state.units.filter((x) => x.alive && x.side !== u.side);
}

export function allies(state: BattleState, u: Unit): Unit[] {
  return state.units.filter((x) => x.alive && x.side === u.side);
}

export function minionsOf(state: BattleState, ownerId: UnitId): Unit[] {
  return state.units.filter((x) => x.alive && x.summoner === ownerId);
}
