/**
 * Seeded RNG (TECH.md "RNG streams"): sfc32 with 128-bit state, stored as plain
 * data so it saves and rewinds with the rest of the state.
 *
 * The functions that draw numbers MUTATE the RngState they are given. Only call
 * them on a draft (the copy `apply` makes), never on a state the UI holds.
 */

export interface RngState {
  a: number;
  b: number;
  c: number;
  d: number;
}

/** Stream names: one for the maze, one for events, one per battle room. */
export type StreamName = "maze" | "events" | `battle:${string}`;

/** cyrb128: hashes a string to four 32-bit words. */
function hash128(text: string): [number, number, number, number] {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

/** The starting state of one stream: a hash of the run seed plus the stream's name. */
export function streamState(runSeed: string, stream: StreamName): RngState {
  const [a, b, c, d] = hash128(`${runSeed}/${stream}`);
  const state: RngState = { a, b, c, d };
  // Warm up so similar seeds diverge.
  for (let i = 0; i < 15; i++) nextU32(state);
  return state;
}

/** Next 32-bit unsigned integer. Mutates `s`. */
export function nextU32(s: RngState): number {
  const t = (((s.a + s.b) | 0) + s.d) | 0;
  s.d = (s.d + 1) >>> 0;
  s.a = (s.b ^ (s.b >>> 9)) >>> 0;
  s.b = (s.c + (s.c << 3)) >>> 0;
  const c = (s.c << 21) | (s.c >>> 11);
  s.c = (c + t) >>> 0;
  return t >>> 0;
}

const TWO_32 = 4294967296;

/** Unbiased whole number in [min, max], both inclusive. Mutates `s`. */
export function rollInt(s: RngState, min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
    throw new RangeError(`rollInt: bad range [${min}, ${max}]`);
  }
  const span = max - min + 1;
  if (span > TWO_32) throw new RangeError("rollInt: range wider than 2^32");
  const limit = TWO_32 - (TWO_32 % span);
  let u = nextU32(s);
  while (u >= limit) u = nextU32(s);
  return min + (u % span);
}

/**
 * True with `chance` percent (a whole number). Always draws exactly one roll,
 * even at 0 or 100, so an action uses the same number of rolls whatever its odds.
 * Chances above 100 (Red Crit) are the caller's job. Mutates `s`.
 */
export function rollPercent(s: RngState, chance: number): boolean {
  return rollInt(s, 1, 100) <= chance;
}

/** Picks one item. Mutates `s`. */
export function pick<T>(s: RngState, items: readonly T[]): T {
  if (items.length === 0) throw new RangeError("pick: empty list");
  return items[rollInt(s, 0, items.length - 1)] as T;
}

/** Fisher–Yates shuffle into a new array. Mutates `s`, not `items`. */
export function shuffle<T>(s: RngState, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rollInt(s, 0, i);
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}
