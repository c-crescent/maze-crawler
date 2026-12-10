/** Where a unit can walk with one Move (TECH.md): through allies, never enemies; stop only on empty hexes. */

import type { HexId } from "./hex";
import { pathTo, type ReachNode, reach } from "./path";
import { occupant } from "./state";
import type { BattleState, Unit } from "./types";
import { effMove } from "./units";

/** Every hex reachable within the unit's Move (its own hex included, at cost 0). */
export function reachable(state: BattleState, u: Unit): Map<HexId, ReachNode> {
  return reach(
    state.map,
    u.pos,
    (hex) => {
      const other = occupant(state, hex);
      return !other || other.side === u.side;
    },
    effMove(u),
  );
}

/** Hexes the unit can end one Move on, cheapest first (ties in hex order), its own hex excluded. */
export function moveDestinations(state: BattleState, u: Unit): HexId[] {
  if (u.statuses.rooted) return [];
  const nodes = reachable(state, u);
  return [...nodes.entries()]
    .filter(([hex]) => hex !== u.pos && !occupant(state, hex))
    .sort(([a, x], [b, y]) => x.cost - y.cost || (a < b ? -1 : a > b ? 1 : 0))
    .map(([hex]) => hex);
}

export function movePath(state: BattleState, u: Unit, to: HexId): HexId[] {
  return pathTo(reachable(state, u), to);
}
