/**
 * Flat-top hex geometry (GDD §5, TECH.md "Hex coordinates"). Positions are
 * axial (q, r); maps are written as columns × rows ("odd-q" offset: odd
 * columns sit half a hex lower) and converted on load.
 */

export interface Hex {
  q: number;
  r: number;
}

export type HexId = `${number},${number}`;

export function hexId(h: Hex): HexId {
  return `${h.q},${h.r}`;
}

export function parseHex(id: HexId): Hex {
  const [q, r] = id.split(",").map(Number);
  return { q: q as number, r: r as number };
}

/** The 6 flat-top directions, clockwise from north. A "straight line" runs along one of them. */
export const HEX_DIRS = ["N", "NE", "SE", "S", "SW", "NW"] as const;
export type HexDir = (typeof HEX_DIRS)[number];

const DELTA: Record<HexDir, Hex> = {
  N: { q: 0, r: -1 },
  NE: { q: 1, r: -1 },
  SE: { q: 1, r: 0 },
  S: { q: 0, r: 1 },
  SW: { q: -1, r: 1 },
  NW: { q: -1, r: 0 },
};

export function step(h: Hex, dir: HexDir, times = 1): Hex {
  const d = DELTA[dir];
  return { q: h.q + d.q * times, r: h.r + d.r * times };
}

export function neighbors(h: Hex): Hex[] {
  return HEX_DIRS.map((dir) => step(h, dir));
}

export function hexDistance(a: Hex, b: Hex): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** The direction from `a` to `b` if `b` lies on a straight line from `a` (and isn't `a`). */
export function straightDir(a: Hex, b: Hex): HexDir | null {
  const dq = b.q - a.q;
  const dr = b.r - a.r;
  const n = hexDistance(a, b);
  if (n === 0) return null;
  for (const dir of HEX_DIRS) {
    const d = DELTA[dir];
    if (d.q * n === dq && d.r * n === dr) return dir;
  }
  return null;
}

/** Offset (column, row) on the map's grid → axial. Odd columns sit half a hex lower. */
export function fromOffset(col: number, row: number): Hex {
  return { q: col, r: row - (col - (col & 1)) / 2 };
}

export function toOffset(h: Hex): { col: number; row: number } {
  return { col: h.q, row: h.r + (h.q - (h.q & 1)) / 2 };
}

/** Rounds fractional axial coordinates to the hex containing them (cube rounding). */
/** The hex containing fractional axial coordinates (cube rounding). */
export function hexRound(fq: number, fr: number): Hex {
  const fs = -fq - fr;
  let q = Math.round(fq);
  let r = Math.round(fr);
  const s = Math.round(fs);
  const dq = Math.abs(q - fq);
  const dr = Math.abs(r - fr);
  const ds = Math.abs(s - fs);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  // Otherwise s had the largest error; it isn't stored, so nothing to fix.
  return { q: q + 0, r: r + 0 }; // + 0 turns -0 into 0
}

const NUDGE = 1e-6;

/**
 * The hexes a straight line from `a` to `b` passes through, ends included.
 * `side` nudges the line a hair to one side, so a line running exactly along an
 * edge between two hexes picks one of them; the other side picks the other.
 */
export function hexLine(a: Hex, b: Hex, side: 1 | -1): Hex[] {
  const n = hexDistance(a, b);
  const aq = a.q + NUDGE * side;
  const ar = a.r + 2 * NUDGE * side;
  const bq = b.q + NUDGE * side;
  const br = b.r + 2 * NUDGE * side;
  const out: Hex[] = [];
  for (let i = 0; i <= n; i++) {
    const t = n === 0 ? 0 : i / n;
    out.push(hexRound(aq + (bq - aq) * t, ar + (br - ar) * t));
  }
  return out;
}
