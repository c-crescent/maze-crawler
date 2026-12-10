import { describe, expect, it } from "vitest";
import { normalizeSeed, SEED_ALPHABET, seedFromBytes } from "../src/core/seed";

describe("seed", () => {
  it("normalizes case, spaces, dashes, and look-alike letters", () => {
    expect(normalizeSeed("abcd-1234")).toBe("ABCD1234");
    expect(normalizeSeed(" o1lI 2345 ")).toBe("01112345");
  });

  it("rejects the wrong length and letters outside the alphabet", () => {
    expect(normalizeSeed("ABC")).toBeNull();
    expect(normalizeSeed("ABCDEFGHJ")).toBeNull();
    expect(normalizeSeed("ABCDEFGU")).toBeNull();
  });

  it("builds valid seeds from bytes", () => {
    const seed = seedFromBytes([0, 31, 32, 255, 1, 2, 3, 4]);
    expect(seed).toHaveLength(8);
    expect(normalizeSeed(seed)).toBe(seed);
    expect([...seed].every((ch) => SEED_ALPHABET.includes(ch))).toBe(true);
  });
});
