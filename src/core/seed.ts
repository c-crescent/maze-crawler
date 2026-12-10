/**
 * Run seeds are short strings (TECH.md "RNG streams"): 8 characters of
 * Crockford base32, which has no I, L, O, or U, so a seed read aloud or typed
 * from a screenshot is hard to get wrong. The app makes new seeds (core may not
 * use Math.random); core only checks and normalizes them.
 */

export const SEED_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const SEED_LENGTH = 8;

/** Uppercases, drops spaces and dashes, maps O→0 and I/L→1. Null if it isn't a valid seed. */
export function normalizeSeed(input: string): string | null {
  const cleaned = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (cleaned.length !== SEED_LENGTH) return null;
  for (const ch of cleaned) {
    if (!SEED_ALPHABET.includes(ch)) return null;
  }
  return cleaned;
}

/** Builds a seed from random bytes the caller supplies (one character per byte). */
export function seedFromBytes(bytes: ArrayLike<number>): string {
  if (bytes.length < SEED_LENGTH) throw new RangeError(`seedFromBytes needs ${SEED_LENGTH} bytes`);
  let out = "";
  for (let i = 0; i < SEED_LENGTH; i++) {
    out += SEED_ALPHABET[(bytes[i] as number) % SEED_ALPHABET.length];
  }
  return out;
}
