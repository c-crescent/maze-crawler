/**
 * Pathfinding (TECH.md): each hex costs 1 Move, rubble 2. Callers say which
 * hexes a unit may pass through (allies yes, enemies no) and which it may stop
 * on (empty ones).
 */

import { type HexId, hexId, neighbors, parseHex } from "./hex";
import { type BattleMap, enterCost, isWall } from "./map";

/** Neighbor ids per hex id. Pure geometry, so one cache serves every map; maps are ≤ 81 hexes. */
const NEIGHBOR_IDS = new Map<HexId, HexId[]>();

function neighborIds(id: HexId): HexId[] {
  let ids = NEIGHBOR_IDS.get(id);
  if (!ids) {
    ids = neighbors(parseHex(id)).map(hexId);
    NEIGHBOR_IDS.set(id, ids);
  }
  return ids;
}

export interface ReachNode {
  cost: number;
  /** The hex before this one on the cheapest path (null at the start). */
  prev: HexId | null;
}

/**
 * Cheapest cost from `from` to every hex within `maxCost`. `passable` says
 * whether the mover may enter a hex (walls are never passable). Ties keep the
 * first path found, so results are deterministic.
 */
export function reach(
  map: BattleMap,
  from: HexId,
  passable: (id: HexId) => boolean,
  maxCost = Number.POSITIVE_INFINITY,
): Map<HexId, ReachNode> {
  const out = new Map<HexId, ReachNode>([[from, { cost: 0, prev: null }]]);
  const done = new Set<HexId>();
  const frontier: HexId[] = [from];
  while (frontier.length > 0) {
    // Small maps (≤ 81 hexes): a linear scan for the cheapest is plenty.
    let best = 0;
    let bestCost = out.get(frontier[0] as HexId)?.cost ?? 0;
    for (let i = 1; i < frontier.length; i++) {
      const c = out.get(frontier[i] as HexId)?.cost ?? 0;
      if (c < bestCost) {
        best = i;
        bestCost = c;
      }
    }
    const here = frontier.splice(best, 1)[0] as HexId;
    if (done.has(here)) continue;
    done.add(here);
    const hereCost = out.get(here)?.cost ?? 0;
    for (const id of neighborIds(here)) {
      if (done.has(id) || isWall(map, id) || !passable(id)) continue;
      const cost = hereCost + enterCost(map, id);
      if (cost > maxCost) continue;
      const known = out.get(id);
      if (!known || cost < known.cost) {
        out.set(id, { cost, prev: here });
        frontier.push(id);
      }
    }
  }
  return out;
}

/** The hexes walked from the start (excluded) to `to` (included). */
export function pathTo(nodes: Map<HexId, ReachNode>, to: HexId): HexId[] {
  const path: HexId[] = [];
  for (let at: HexId | null = to; at !== null; ) {
    const node = nodes.get(at);
    if (!node) throw new Error(`pathTo: ${to} not reached`);
    if (node.prev === null) break;
    path.unshift(at);
    at = node.prev;
  }
  return path;
}
