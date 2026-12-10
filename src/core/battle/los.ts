/**
 * Line of sight (GDD §5, TECH.md): pillars and walls (off the map) block it;
 * units and rubble don't. A line that runs exactly along the edge between two
 * hexes is blocked only if both hexes block it. The two end hexes never block.
 */

import { type HexId, hexDistance, hexId, hexLine, parseHex } from "./hex";
import { type BattleMap, isWall } from "./map";

export function lineOfSight(map: BattleMap, from: HexId, to: HexId): boolean {
  const a = parseHex(from);
  const b = parseHex(to);
  const n = hexDistance(a, b);
  if (n <= 1) return true;
  const one = hexLine(a, b, 1);
  const other = hexLine(a, b, -1);
  for (let i = 1; i < n; i++) {
    const x = hexId(one[i] as { q: number; r: number });
    const y = hexId(other[i] as { q: number; r: number });
    if (isWall(map, x) && isWall(map, y)) return false;
  }
  return true;
}
