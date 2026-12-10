import { expect, it } from "vitest";
import { nextU32 } from "../src/core/rng";

/** The published sfc32 (PractRand; bryc's JavaScript port), written the usual way. */
function referenceSfc32(a: number, b: number, c: number, d: number) {
  return () => {
    a |= 0;
    b |= 0;
    c |= 0;
    d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
}

it("our generator is exactly sfc32", () => {
  const seeds: [number, number, number, number][] = [
    [1, 2, 3, 4],
    [0xdeadbeef, 0x12345678, 0xffffffff, 0],
  ];
  for (const [a, b, c, d] of seeds) {
    const reference = referenceSfc32(a, b, c, d);
    const ours = { a, b, c, d };
    for (let i = 0; i < 10000; i++) expect(nextU32(ours)).toBe(reference());
  }
});
